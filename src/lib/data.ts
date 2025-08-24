import type { Player, Match, Ranking } from '@/lib/types';

export const players: Player[] = [
  { id: '104925', firstName: 'Novak', lastName: 'Djokovic', hand: 'R', birthDate: '1987-05-22', countryCode: 'SRB', height: 188 },
  { id: '104745', firstName: 'Rafael', lastName: 'Nadal', hand: 'L', birthDate: '1986-06-03', countryCode: 'ESP', height: 185 },
  { id: '103819', firstName: 'Roger', lastName: 'Federer', hand: 'R', birthDate: '1981-08-08', countryCode: 'SUI', height: 185 },
  { id: '207989', firstName: 'Carlos', lastName: 'Alcaraz', hand: 'R', birthDate: '2003-05-05', countryCode: 'ESP', height: 183 },
  { id: '206173', firstName: 'Jannik', lastName: 'Sinner', hand: 'R', birthDate: '2001-08-16', countryCode: 'ITA', height: 188 },
  { id: '126207', firstName: 'Daniil', lastName: 'Medvedev', hand: 'R', birthDate: '1996-02-11', countryCode: 'RUS', height: 198 },
];

export const rankings: Ranking[] = [
  // Simplified data for Djokovic
  { rankingDate: '2023-01-09', rank: 5, playerId: '104925', points: 5070 },
  { rankingDate: '2023-06-12', rank: 1, playerId: '104925', points: 7595 },
  { rankingDate: '2023-09-11', rank: 1, playerId: '104925', points: 11795 },
  { rankingDate: '2024-01-08', rank: 1, playerId: '104925', points: 11055 },
  { rankingDate: '2024-06-10', rank: 3, playerId: '104925', points: 8360 },

  // Simplified data for Alcaraz
  { rankingDate: '2023-01-09', rank: 1, playerId: '207989', points: 6820 },
  { rankingDate: '2023-06-12', rank: 2, playerId: '207989', points: 7175 },
  { rankingDate: '2023-09-11', rank: 2, playerId: '207989', points: 8535 },
  { rankingDate: '2024-01-08', rank: 2, playerId: '207989', points: 8855 },
  { rankingDate: '2024-06-10', rank: 2, playerId: '207989', points: 9890 },
  
  // Simplified data for Sinner
  { rankingDate: '2023-01-09', rank: 15, playerId: '206173', points: 2410 },
  { rankingDate: '2023-06-12', rank: 9, playerId: '206173', points: 3300 },
  { rankingDate: '2023-09-11', rank: 7, playerId: '206173', points: 4665 },
  { rankingDate: '2024-01-08', rank: 4, playerId: '206173', points: 6490 },
  { rankingDate: '2024-06-10', rank: 1, playerId: '206173', points: 9525 },

  // Top 5 for a specific date
  { rankingDate: '2024-07-15', rank: 1, playerId: '206173', points: 9525 },
  { rankingDate: '2024-07-15', rank: 2, playerId: '207989', points: 8890 },
  { rankingDate: '2024-07-15', rank: 3, playerId: '104925', points: 8360 },
  { rankingDate: '2024-07-15', rank: 4, playerId: '126207', points: 6885 },
  { rankingDate: '2024-07-15', rank: 5, playerId: '103819', points: 5430 },
];

export const matches: Match[] = [
  {
    id: 'M2023-1', tourneyName: 'Roland Garros', surface: 'Clay', tourneyDate: '2023-05-28',
    winnerId: '104925', loserId: '207989', score: '6-3 5-7 6-1 6-1', bestOf: 5, round: 'SF', minutes: 189,
    winnerStats: { aces: 5, doubleFaults: 3, servePoints: 102, firstServesIn: 68, firstServePointsWon: 52, secondServePointsWon: 18, breakPointsFaced: 4, breakPointsSaved: 3, returnPointsWon: 45, totalPointsWon: 125 },
    loserStats: { aces: 8, doubleFaults: 2, servePoints: 110, firstServesIn: 75, firstServePointsWon: 45, secondServePointsWon: 15, breakPointsFaced: 12, breakPointsSaved: 5, returnPointsWon: 32, totalPointsWon: 92 },
  },
  {
    id: 'M2023-2', tourneyName: 'Wimbledon', surface: 'Grass', tourneyDate: '2023-07-03',
    winnerId: '207989', loserId: '104925', score: '1-6 7-6(6) 6-1 3-6 6-4', bestOf: 5, round: 'F', minutes: 282,
    winnerStats: { aces: 9, doubleFaults: 5, servePoints: 168, firstServesIn: 109, firstServePointsWon: 81, secondServePointsWon: 30, breakPointsFaced: 15, breakPointsSaved: 10, returnPointsWon: 50, totalPointsWon: 168 },
    loserStats: { aces: 2, doubleFaults: 3, servePoints: 168, firstServesIn: 108, firstServePointsWon: 74, secondServePointsWon: 32, breakPointsFaced: 19, breakPointsSaved: 14, returnPointsWon: 57, totalPointsWon: 166 },
  },
  {
    id: 'M2024-1', tourneyName: 'Australian Open', surface: 'Hard', tourneyDate: '2024-01-14',
    winnerId: '206173', loserId: '104925', score: '6-1 6-2 6-7(6) 6-3', bestOf: 5, round: 'SF', minutes: 201,
    winnerStats: { aces: 9, doubleFaults: 1, servePoints: 111, firstServesIn: 83, firstServePointsWon: 67, secondServePointsWon: 18, breakPointsFaced: 0, breakPointsSaved: 0, returnPointsWon: 45, totalPointsWon: 130 },
    loserStats: { aces: 7, doubleFaults: 4, servePoints: 110, firstServesIn: 72, firstServePointsWon: 50, secondServePointsWon: 18, breakPointsFaced: 8, breakPointsSaved: 3, returnPointsWon: 26, totalPointsWon: 94 },
  },
  {
    id: 'M2024-2', tourneyName: 'Australian Open', surface: 'Hard', tourneyDate: '2024-01-14',
    winnerId: '206173', loserId: '126207', score: '3-6 3-6 6-4 6-4 6-3', bestOf: 5, round: 'F', minutes: 224,
    winnerStats: { aces: 14, doubleFaults: 5, servePoints: 147, firstServesIn: 93, firstServePointsWon: 71, secondServePointsWon: 31, breakPointsFaced: 6, breakPointsSaved: 4, returnPointsWon: 54, totalPointsWon: 156 },
    loserStats: { aces: 11, doubleFaults: 3, servePoints: 161, firstServesIn: 111, firstServePointsWon: 82, secondServePointsWon: 20, breakPointsFaced: 9, breakPointsSaved: 5, returnPointsWon: 45, totalPointsWon: 147 },
  },
];

// Helper functions to get data. In a real app, these would be API calls.

export const getPlayers = async () => players;
export const getPlayerById = async (id: string) => players.find(p => p.id === id);

export const getMatches = async () => matches;
export const getMatchById = async (id: string) => matches.find(m => m.id === id);
export const getPlayerMatches = async (playerId: string) => matches.filter(m => m.winnerId === playerId || m.loserId === playerId);

export const getRankings = async () => rankings;
export const getPlayerRankings = async (playerId: string) => rankings.filter(r => r.playerId === playerId).sort((a, b) => new Date(a.rankingDate).getTime() - new Date(b.rankingDate).getTime());
export const getRankingsByDate = async (date: string) => rankings.filter(r => r.rankingDate === date).sort((a,b) => a.rank - b.rank);
