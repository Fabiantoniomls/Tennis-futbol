export type Player = {
  id: string; // Corresponds to player_id
  firstName: string;
  lastName: string;
  fullName: string;
  hand: 'R' | 'L' | 'A';
  birthDate: string;
  countryCode: string;
  height: number; // in cm

  currentRanking: number;
  currentPoints: number;
  lastUpdated: string; // timestamp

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

export type Ranking = {
  rankingDate: string;
  rank: number;
  playerId: string;
  points: number | null;
};

export type Match = {
  id: string; // auto-generated
  tourneyId: string;
  tourneyName: string;
  tourneyDate: string;
  tourneyLevel: 'G' | 'M' | 'A' | 'F' | 'O'; // Grand Slam, Masters, ATP 500/250, Tour Finals, Olympics
  surface: 'Hard' | 'Clay' | 'Grass' | 'Carpet';
  
  matchNum: number;
  winnerId: string;
  loserId: string;
  winnerName: string;
  loserName: string;

  winnerRank: number;
  winnerRankPoints: number;
  loserRank: number;
  loserRankPoints: number;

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
  servePoints: number; // Not in schema, but present in old types. Let's assume it from `first_serve_total`
  firstServesIn: number; // Corresponds to first_serve_in
  firstServePointsWon: number;
  secondServePointsWon: number;
  breakPointsFaced: number; // Corresponds to break_points_total
  breakPointsSaved: number;
  returnPointsWon: number;
  totalPointsWon: number;
};

export type Tournament = {
    tourneyId: string;
    name: string;
    location: string;
    country: string;
    date: string;
    level: 'G' | 'M' | 'A' | 'F' | 'O';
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
