// SCRIPT DE MIGRACIÓN ATP DATA → FIREBASE
// Ejecutar con Node.js + Firebase Admin SDK

// NOTE: This file is designed to be run from the command line using `ts-node` or a similar tool.
// It is not part of the Next.js application bundle.

import admin from 'firebase-admin';
import fs from 'fs';
import csv from 'csv-parser';
import path from 'path';

// CONFIGURACIÓN
const DATA_PATH = './data/tennis_atp-master/'; // Ruta a tu carpeta descomprimida
const BATCH_SIZE = 500; // Firebase batch limit
const YEARS_TO_PROCESS = [2024, 2023, 2022]; // Empezar con años recientes

class ATPDataMigration {
  private db: admin.firestore.Firestore;
  private players: Map<string, any>;
  private processed: { players: number; matches: number; rankings: number };

  constructor() {
    // Inicializar Firebase Admin
    // Asegúrate de tener tu serviceAccountKey.json en la raíz del proyecto
    if (!fs.existsSync('./serviceAccountKey.json')) {
        console.error("❌ Error: El archivo serviceAccountKey.json no se encontró en la raíz del proyecto.");
        console.error("Por favor, descárgalo desde tu consola de Firebase y colócalo en la raíz.");
        process.exit(1);
    }
    const serviceAccount = JSON.parse(fs.readFileSync('./serviceAccountKey.json', 'utf8'));

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });

    this.db = admin.firestore();
    this.players = new Map();
    this.processed = {
      players: 0,
      matches: 0,
      rankings: 0
    };
  }

  // PASO 1: Procesar jugadores
  async processPlayers() {
    console.log('📊 Procesando jugadores...');
    
    return new Promise<void>((resolve, reject) => {
      const players: any[] = [];
      
      fs.createReadStream(path.join(DATA_PATH, 'atp_players.csv'))
        .pipe(csv())
        .on('data', (row) => {
          const player = {
            id: row.player_id,
            firstName: row.name_first || '',
            lastName: row.name_last || '',
            fullName: `${row.name_first || ''} ${row.name_last || ''}`.trim(),
            hand: row.hand || null,
            birthDate: this.parseDate(row.birth_date),
            countryCode: row.ioc || null,
            height: row.height ? parseInt(row.height) : null,
            
            // Inicializar stats (se calculará después)
            currentRanking: null,
            currentPoints: null,
            lastUpdated: null,
            careerStats: {
              titles: 0,
              matchesWon: 0,
              matchesLost: 0,
              winPercentage: 0,
              prizeMoney: 0, // No disponible en los datos base
              surfaces: {
                hard: { wins: 0, losses: 0, percentage: 0 },
                clay: { wins: 0, losses: 0, percentage: 0 },
                grass: { wins: 0, losses: 0, percentage: 0 }
              }
            },
            
            active: true, // Asumimos activo, se puede refinar después
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          
          players.push(player);
          this.players.set(row.player_id, player);
        })
        .on('end', async () => {
          console.log(`Found ${players.length} players`);
          await this.batchWriteToFirestore('players', players, 'id');
          this.processed.players = players.length;
          resolve();
        })
        .on('error', reject);
    });
  }

  // PASO 2: Procesar rankings actuales
  async processCurrentRankings() {
    console.log('🏆 Procesando rankings actuales...');
    
    const rankingFile = path.join(DATA_PATH, 'atp_rankings_current.csv');
     if (!fs.existsSync(rankingFile)) {
      console.log(`⚠️ Archivo ${rankingFile} no existe, usando el archivo de rankings más reciente disponible.`);
      const recentRankingFile = this.getMostRecentRankingFile();
      if(recentRankingFile) {
        return this.processRankingsFromFile(recentRankingFile, true);
      } else {
        console.error('❌ No se encontraron archivos de rankings para procesar.');
        return;
      }
    }

    return this.processRankingsFromFile('atp_rankings_current.csv', true);
  }

  getMostRecentRankingFile(): string | null {
    const files = fs.readdirSync(DATA_PATH);
    const rankingFiles = files.filter(f => f.startsWith('atp_rankings_') && f.endsWith('.csv'));
    rankingFiles.sort().reverse(); // Ordena para que el más reciente (ej. 'atp_rankings_20s.csv') quede primero
    return rankingFiles.length > 0 ? rankingFiles[0] : null;
  }
  
  async processRankingsFromFile(fileName: string, updatePlayerInfo: boolean) {
    console.log(`🏆 Procesando rankings desde ${fileName}...`);
    const rankingFile = path.join(DATA_PATH, fileName);
  
    return new Promise<void>((resolve, reject) => {
      const rankings: any[] = [];
      const rankingUpdates: Promise<any>[] = [];
      
      fs.createReadStream(rankingFile)
        .pipe(csv())
        .on('data', (row) => {
          if (this.players.has(row.player_id)) {
            const rankingData = {
              rankingDate: this.parseDate(row.ranking_date),
              rank: parseInt(row.rank),
              playerId: row.player_id,
              points: parseInt(row.points) || 0
            };
            rankings.push(rankingData);

            if(updatePlayerInfo){
              const playerDoc = this.db.collection('players').doc(rankingData.playerId);
              rankingUpdates.push(playerDoc.update({
                currentRanking: rankingData.rank,
                currentPoints: rankingData.points,
                lastUpdated: rankingData.rankingDate,
                updatedAt: new Date().toISOString()
              }));
            }
          }
        })
        .on('end', async () => {
          console.log(`Found ${rankings.length} rankings in ${fileName}`);
          
          if (updatePlayerInfo) {
            await Promise.all(rankingUpdates);
            console.log(`Updated current ranking info for ${rankingUpdates.length} players.`);
          }

          // Aquí podrías guardar los rankings históricos si tuvieras una collection 'rankings'
          // await this.batchWriteToFirestore('rankings', rankings);

          this.processed.rankings += rankings.length;
          resolve();
        })
        .on('error', reject);
    });
  }


  // PASO 3: Procesar partidos (años recientes primero)
  async processMatches(year: number) {
    console.log(`🎾 Procesando partidos ${year}...`);
    
    const matchFile = path.join(DATA_PATH, `atp_matches_${year}.csv`);
    if (!fs.existsSync(matchFile)) {
      console.log(`⚠️ Archivo ${matchFile} no existe, saltando...`);
      return;
    }

    return new Promise<void>((resolve, reject) => {
      const matches: any[] = [];
      
      fs.createReadStream(matchFile)
        .pipe(csv())
        .on('data', (row) => {
          // Validar que ambos jugadores existan
          if (!this.players.has(row.winner_id) || !this.players.has(row.loser_id)) {
            return;
          }

          const match = {
            // Identificación
            tourneyId: row.tourney_id,
            tourneyName: row.tourney_name,
            tourneyDate: this.parseDate(row.tourney_date),
            tourneyLevel: row.tourney_level,
            surface: this.normalizeSurface(row.surface),
            
            // Match info
            matchNum: parseInt(row.match_num) || 0,
            winnerId: row.winner_id,
            loserId: row.loser_id,
            winnerName: this.players.get(row.winner_id)?.fullName || '',
            loserName: this.players.get(row.loser_id)?.fullName || '',
            
            // Rankings
            winnerRank: row.winner_rank ? parseInt(row.winner_rank) : null,
            winnerRankPoints: row.winner_rank_points ? parseInt(row.winner_rank_points) : null,
            loserRank: row.loser_rank ? parseInt(row.loser_rank) : null,
            loserRankPoints: row.loser_rank_points ? parseInt(row.loser_rank_points) : null,
            
            // Resultado
            score: row.score || '',
            bestOf: row.best_of ? parseInt(row.best_of) : 3,
            round: row.round || '',
            minutes: row.minutes ? parseInt(row.minutes) : null,
            
            // Stats (si disponible)
            stats: this.parseMatchStats(row),
            
            // Análisis
            upset: this.isUpset(row.winner_rank, row.loser_rank),
            rankingDiff: this.getRankingDiff(row.winner_rank, row.loser_rank),
            pointsDiff: this.getPointsDiff(row.winner_rank_points, row.loser_rank_points),
            
            // Metadatos
            createdAt: new Date().toISOString(),
            indexedAt: new Date().toISOString()
          };
          
          matches.push(match);
        })
        .on('end', async () => {
          console.log(`Found ${matches.length} matches for ${year}`);
          await this.batchWriteToFirestore('matches', matches);
          this.processed.matches += matches.length;
          resolve();
        })
        .on('error', reject);
    });
  }

  // UTILIDADES
  parseDate(dateStr: string) {
    if (!dateStr) return null;
    // Formato: YYYYMMDD → YYYY-MM-DD
    if (dateStr.length === 8) {
      return `${dateStr.substr(0,4)}-${dateStr.substr(4,2)}-${dateStr.substr(6,2)}`;
    }
    return dateStr;
  }

  normalizeSurface(surface: string) {
    if (!surface) return 'Hard';
    const s = surface.toLowerCase();
    if (s.includes('hard')) return 'Hard';
    if (s.includes('clay')) return 'Clay';
    if (s.includes('grass')) return 'Grass';
    if (s.includes('carpet')) return 'Carpet';
    return 'Hard'; // Default
  }

  parseMatchStats(row: any) {
    if (!row.w_ace && !row.l_ace) return null;
    
    return {
      winner: {
        aces: parseInt(row.w_ace) || 0,
        doubleFaults: parseInt(row.w_df) || 0,
        servePoints: parseInt(row.w_svpt) || 0,
        firstServesIn: parseInt(row.w_1stIn) || 0,
        firstServePointsWon: parseInt(row.w_1stWon) || 0,
        secondServePointsWon: parseInt(row.w_2ndWon) || 0,
        breakPointsSaved: parseInt(row.w_bpSaved) || 0,
        breakPointsFaced: parseInt(row.w_bpFaced) || 0,
        returnPointsWon: 0, 
        totalPointsWon: 0
      },
      loser: {
        aces: parseInt(row.l_ace) || 0,
        doubleFaults: parseInt(row.l_df) || 0,
        servePoints: parseInt(row.l_svpt) || 0,
        firstServesIn: parseInt(row.l_1stIn) || 0,
        firstServePointsWon: parseInt(row.l_1stWon) || 0,
        secondServePointsWon: parseInt(row.l_2ndWon) || 0,
        breakPointsSaved: parseInt(row.l_bpSaved) || 0,
        breakPointsFaced: parseInt(row.l_bpFaced) || 0,
        returnPointsWon: 0,
        totalPointsWon: 0
      }
    };
  }

  isUpset(winnerRank: string, loserRank: string) {
    const wr = parseInt(winnerRank);
    const lr = parseInt(loserRank);
    return !!(wr && lr && wr > lr);
  }

  getRankingDiff(winnerRank: string, loserRank: string) {
    const wr = parseInt(winnerRank);
    const lr = parseInt(loserRank);
    return (wr && lr) ? Math.abs(wr - lr) : 0;
  }

  getPointsDiff(winnerPoints: string, loserPoints: string) {
    const wp = parseInt(winnerPoints);
    const lp = parseInt(loserPoints);
    return (wp && lp) ? Math.abs(wp - lp) : 0;
  }

  // Batch write a Firestore
  async batchWriteToFirestore(collection: string, data: any[], idField: string | null = null) {
    if (data.length === 0) {
      console.log(`No data to write for ${collection}.`);
      return;
    }
    const chunks = this.chunkArray(data, BATCH_SIZE);
    
    for (let i = 0; i < chunks.length; i++) {
      const batch = this.db.batch();
      const chunk = chunks[i];
      
      chunk.forEach(item => {
        const docId = idField ? item[idField] : this.db.collection(collection).doc().id;
        const docRef = this.db.collection(collection).doc(docId);
        batch.set(docRef, item);
      });
      
      await batch.commit();
      console.log(`✅ Batch ${i + 1}/${chunks.length} committed to ${collection}`);
    }
  }

  chunkArray(array: any[], size: number) {
    const chunks = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }

  // EJECUTAR MIGRACIÓN COMPLETA
  async runMigration() {
    console.log('🚀 Iniciando migración ATP → Firebase...');
    const startTime = Date.now();
    
    try {
      // 1. Procesar jugadores
      await this.processPlayers();
      
      // 2. Procesar rankings actuales
      await this.processCurrentRankings();
      
      // 3. Procesar partidos (años recientes primero)
      for (const year of YEARS_TO_PROCESS) {
        await this.processMatches(year);
      }
      
      const endTime = Date.now();
      const duration = (endTime - startTime) / 1000;
      
      console.log('\n✅ MIGRACIÓN COMPLETADA');
      console.log(`📊 Jugadores procesados: ${this.processed.players}`);
      console.log(`🏆 Rankings procesados: ${this.processed.rankings}`);
      console.log(`🎾 Partidos procesados: ${this.processed.matches}`);
      console.log(`⏱️ Tiempo total: ${duration.toFixed(2)}s`);
      
    } catch (error) {
      console.error('❌ Error en migración:', error);
    }
  }
}

// EJECUTAR
// Para ejecutar este script, necesitarás ts-node:
// 1. npm install -g ts-node
// 2. ts-node src/lib/migration.ts
const migration = new ATPDataMigration();
migration.runMigration().then(() => {
    console.log("Cerrando la aplicación de Firebase.");
    admin.app().delete();
});
