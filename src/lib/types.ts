// Corresponds to the 'players' collection
export type Player = {
  id: string; // player_id
  firstName: string;
  lastName: string;
  fullName: string;
  hand: 'R' | 'L' | 'A' | null;
  birthDate: string | null;
  countryCode: string | null;
  height: number | null;
  currentRanking: number | null;
  currentPoints: number | null;
  lastUpdated: string | null;
  careerStats: {
    titles: number;
    matchesWon: number;
    matchesLost: number;
    winPercentage: number;
    prizeMoney: number;
    surfaces: {
      hard: { wins: number; losses: number; percentage: number };
      clay: { wins: number; losses: number; percentage: number };
      grass: { wins: number; losses: number; percentage: number };
    };
  };
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

// Represents a single ranking entry, can be a subcollection or its own collection.
export type Ranking = {
  rankingDate: string;
  rank: number;
  playerId: string;
  points: number | null;
};

// Corresponds to the 'matches' collection
export type Match = {
  id: string; // auto-generated
  tourneyId: string;
  tourneyName: string;
  tourneyDate: string | null;
  tourneyLevel: 'G' | 'M' | 'A' | 'F' | 'O' | string;
  surface: 'Hard' | 'Clay' | 'Grass' | 'Carpet';
  
  matchNum: number;
  winnerId: string;
  loserId: string;
  winnerName: string;
  loserName: string;

  winnerRank: number | null;
  winnerRankPoints: number | null;
  loserRank: number | null;
  loserRankPoints: number | null;

  score: string;
  bestOf: 3 | 5;
  round: string;
  minutes: number | null;

  stats: {
    winner: MatchStats | null;
    loser: MatchStats | null;
  } | null;

  upset: boolean;
  rankingDiff: number;
  pointsDiff: number;

  createdAt: string;
  indexedAt: string;
};

export type MatchStats = {
  aces: number;
  doubleFaults: number;
  servePoints: number; // Corresponds to w_svpt or l_svpt, represents total serves
  firstServesIn: number; // Corresponds to w_1stIn, l_1stIn
  firstServePointsWon: number; // w_1stWon, l_1stWon
  secondServePointsWon: number; // w_2ndWon, l_2ndWon
  breakPointsFaced: number; // w_bpFaced, l_bpFaced
  breakPointsSaved: number; // w_bpSaved, l_bpSaved
  returnPointsWon: number; // Needs calculation
  totalPointsWon: number; // Needs calculation
};

// Corresponds to the 'tournaments' collection
export type Tournament = {
    tourneyId: string;
    name: string;
    location: string;
    country: string;
    date: string;
    level: 'G' | 'M' | 'A' | 'F' | 'O' | string;
    surface: 'Hard' | 'Clay' | 'Grass' | 'Carpet';
    drawSize: number;
    prizeMoney: number;
    stats: {
        totalMatches: number;
        upsets: number;
        avgMatchDuration: number;
        acesTotal: number;
    };
    completed: boolean;
    year: number;
    weekOfYear: number;
};

// Corresponds to the 'predictions' collection
export type Prediction = {
    id: string; // auto-generated
    matchId: string;
    predictionDate: string; // ISO timestamp
    player1Id: string;
    player2Id: string;
    player1Name: string;
    player2Name: string;
    predictedWinnerId: string;
    confidence: number;
    predictedProbability: {
        player1: number;
        player2: number;
    };
    bookmakerOdds: {
        [bookmaker: string]: { player1: number; player2: number };
    };
    expectedValue: {
        player1: number;
        player2: number;
        recommendedBet: string;
        valueRating: 'LOW' | 'MEDIUM' | 'HIGH';
    };
    actualWinnerId: string | null;
    result: 'WIN' | 'LOSS' | null;
    roi: number | null;
    algorithmVersion: string;
    status: 'PENDING' | 'COMPLETED' | 'CANCELLED';
    published: boolean;
    createdAt: string;
    updatedAt: string;
};

// Corresponds to the 'user_subscriptions' collection
export type UserSubscription = {
    userId: string;
    email: string;
    subscriptionType: 'free' | 'premium';
    subscriptionStart: string;
    subscriptionEnd: string;
    picksLimit: number; // -1 for unlimited
    status: 'active' | 'cancelled' | 'expired';
    picksViewedThisMonth: number;
    lastLogin: string;
    createdAt: string;
};
