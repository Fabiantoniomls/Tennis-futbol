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
const YEARS_TO_PROCESS = [2022, 2023, 2024]; // Empezar con años recientes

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
            player_id: row.player_id,
            first_name: row.name_first || '',
            last_name: row.name_last || '',
            full_name: `${row.name_first || ''} ${row.name_last || ''}`.trim(),
            hand: row.hand || null,
            birth_date: this.parseDate(row.birth_date),
            country_code: row.ioc || null,
            height: row.height ? parseInt(row.height) : null,
            
            // Inicializar stats (se calculará después)
            current_ranking: null,
            current_points: null,
            last_updated: null,
            career_stats: {
              titles: 0,
              matches_won: 0,
              matches_lost: 0,
              win_percentage: 0,
              prize_money: 0,
              surfaces: {
                hard: { wins: 0, losses: 0, percentage: 0 },
                clay: { wins: 0, losses: 0, percentage: 0 },
                grass: { wins: 0, losses: 0, percentage: 0 }
              }
            },
            
            active: true, // Asumimos activo, se puede refinar después
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          
          players.push(player);
          this.players.set(row.player_id, player);
        })
        .on('end', async () => {
          console.log(`Found ${players.length} players`);
          await this.batchWriteToFirestore('players', players, 'player_id');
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
      console.log(`⚠️ Archivo ${rankingFile} no existe, usando atp_rankings_20s.csv en su lugar.`);
      // Fallback a otro archivo si el de rankings actuales no está
      return this.processRankingsFromFile('atp_rankings_20s.csv');
    }

    return new Promise<void>((resolve, reject) => {
      const rankings: any[] = [];
      
      fs.createReadStream(rankingFile)
        .pipe(csv())
        .on('data', (row) => {
          if (this.players.has(row.player_id)) { // Ajustado a player_id
            rankings.push({
              player_id: row.player_id,
              ranking: parseInt(row.rank_number), // Ajustado a rank_number
              points: parseInt(row.rank_points) || 0, // Ajustado a rank_points
              date: this.parseDate(row.ranking_date)
            });
          }
        })
        .on('end', async () => {
          console.log(`Found ${rankings.length} current rankings`);
          
          // Actualizar jugadores con ranking actual
          for (const ranking of rankings) {
            const playerDoc = this.db.collection('players').doc(ranking.player_id);
            await playerDoc.update({
              current_ranking: ranking.ranking,
              current_points: ranking.points,
              last_updated: ranking.date,
              updated_at: new Date().toISOString()
            });
          }
          
          this.processed.rankings = rankings.length;
          resolve();
        })
        .on('error', reject);
    });
  }

  async processRankingsFromFile(fileName: string) {
    console.log(`🏆 Procesando rankings desde ${fileName}...`);
    const rankingFile = path.join(DATA_PATH, fileName);
    if (!fs.existsSync(rankingFile)) {
        console.log(`⚠️ Archivo ${rankingFile} no existe, saltando...`);
        return;
    }
  
    // Lógica para procesar rankings de un archivo específico y actualizar el 'current_ranking' del jugador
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
            tourney_id: row.tourney_id,
            tourney_name: row.tourney_name,
            tourney_date: this.parseDate(row.tourney_date),
            tourney_level: row.tourney_level,
            surface: this.normalizeSurface(row.surface),
            
            // Match info
            match_num: parseInt(row.match_num) || 0,
            winner_id: row.winner_id,
            loser_id: row.loser_id,
            winner_name: this.players.get(row.winner_id)?.full_name || '',
            loser_name: this.players.get(row.loser_id)?.full_name || '',
            
            // Rankings
            winner_rank: row.winner_rank ? parseInt(row.winner_rank) : null,
            winner_rank_points: row.winner_rank_points ? parseInt(row.winner_rank_points) : null,
            loser_rank: row.loser_rank ? parseInt(row.loser_rank) : null,
            loser_rank_points: row.loser_rank_points ? parseInt(row.loser_rank_points) : null,
            
            // Resultado
            score: row.score || '',
            best_of: row.best_of ? parseInt(row.best_of) : 3,
            round: row.round || '',
            minutes: row.minutes ? parseInt(row.minutes) : null,
            
            // Stats (si disponible)
            stats: this.parseMatchStats(row),
            
            // Análisis
            upset: this.isUpset(row.winner_rank, row.loser_rank),
            ranking_diff: this.getRankingDiff(row.winner_rank, row.loser_rank),
            points_diff: this.getPointsDiff(row.winner_rank_points, row.loser_rank_points),
            
            // Metadatos
            created_at: new Date().toISOString(),
            indexed_at: new Date().toISOString()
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
    // Solo incluir si hay stats disponibles
    if (!row.w_ace && !row.l_ace) return null;
    
    const w_svpt = parseInt(row.w_svpt) || 0;
    const w_1stIn = parseInt(row.w_1stIn) || 0;
    const w_1stWon = parseInt(row.w_1stWon) || 0;
    const w_2ndWon = parseInt(row.w_2ndWon) || 0;
    
    const l_svpt = parseInt(row.l_svpt) || 0;
    const l_1stIn = parseInt(row.l_1stIn) || 0;
    const l_1stWon = parseInt(row.l_1stWon) || 0;
    const l_2ndWon = parseInt(row.l_2ndWon) || 0;

    return {
      winner: {
        aces: parseInt(row.w_ace) || 0,
        double_faults: parseInt(row.w_df) || 0,
        serve_points: w_svpt,
        first_serves_in: w_1stIn,
        first_serve_points_won: w_1stWon,
        second_serve_points_won: w_2ndWon,
        break_points_saved: parseInt(row.w_bpSaved) || 0,
        break_points_faced: parseInt(row.w_bpFaced) || 0,
        return_points_won: 0, // Placeholder
        total_points_won: w_1stWon + w_2ndWon, // Simplified
      },
      loser: {
        aces: parseInt(row.l_ace) || 0,
        double_faults: parseInt(row.l_df) || 0,
        serve_points: l_svpt,
        first_serves_in: l_1stIn,
        first_serve_points_won: l_1stWon,
        second_serve_points_won: l_2ndWon,
        break_points_saved: parseInt(row.l_bpSaved) || 0,
        break_points_faced: parseInt(row.l_bpFaced) || 0,
        return_points_won: 0, // Placeholder
        total_points_won: l_1stWon + l_2ndWon, // Simplified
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
      console.log(`⏱️ Tiempo total: ${duration}s`);
      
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
