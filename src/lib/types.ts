export type Player = {
  id: string;
  firstName: string;
  lastName: string;
  hand: 'R' | 'L' | 'A';
  birthDate: string;
  countryCode: string;
  height: number; // in cm
};

export type Ranking = {
  rankingDate: string;
  rank: number;
  playerId: string;
  points: number | null;
};

export type Match = {
  id: string;
  tourneyName: string;
  surface: 'Hard' | 'Clay' | 'Grass' | 'Carpet';
  tourneyDate: string;
  winnerId: string;
  loserId: string;
  score: string;
  bestOf: 3 | 5;
  round: string;
  minutes: number | null;
  winnerStats: MatchStats | null;
  loserStats: MatchStats | null;
};

export type MatchStats = {
  aces: number;
  doubleFaults: number;
  servePoints: number;
  firstServesIn: number;
  firstServePointsWon: number;
  secondServePointsWon: number;
  breakPointsFaced: number;
  breakPointsSaved: number;
  returnPointsWon: number;
  totalPointsWon: number;
};
