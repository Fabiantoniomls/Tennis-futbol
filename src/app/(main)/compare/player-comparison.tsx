"use client";

import React, { useState, useMemo } from 'react';
import type { Player, Match, MatchStats } from '@/lib/types';
import { Combobox } from '@/components/combobox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

type PlayerComparisonProps = {
  players: Player[];
  matches: (Omit<Match, 'stats'> & { winnerStats?: MatchStats, loserStats?: MatchStats })[];
};

type PlayerStats = {
  wins: number;
  losses: number;
  aces: number;
  doubleFaults: number;
  firstServePercentage: string;
  firstServeWonPercentage: string;
  secondServeWonPercentage: string;
  breakPointsSavedPercentage: string;
};

function calculateStats(playerId: string, allMatches: (Omit<Match, 'stats'> & { winnerStats?: MatchStats, loserStats?: MatchStats })[]): PlayerStats {
  const playerMatches = allMatches.filter(m => m.winnerId === playerId || m.loserId === playerId);
  let wins = 0, losses = 0;
  const totals = { aces: 0, doubleFaults: 0, servePoints: 0, firstServesIn: 0, firstServePointsWon: 0, secondServePointsWon: 0, breakPointsFaced: 0, breakPointsSaved: 0 };

  for (const match of playerMatches) {
    const isWinner = match.winnerId === playerId;
    if (isWinner) wins++; else losses++;
    
    const stats = isWinner ? match.winnerStats : match.loserStats;
    if (stats) {
        Object.keys(totals).forEach(key => {
            (totals as any)[key] += (stats as any)[key] || 0;
        });
    }
  }

  return {
    wins, losses,
    aces: totals.aces,
    doubleFaults: totals.doubleFaults,
    firstServePercentage: totals.servePoints > 0 ? (totals.firstServesIn / totals.servePoints * 100).toFixed(1) : '0.0',
    firstServeWonPercentage: totals.firstServesIn > 0 ? (totals.firstServePointsWon / totals.firstServesIn * 100).toFixed(1) : '0.0',
    secondServeWonPercentage: (totals.servePoints - totals.firstServesIn) > 0 ? (totals.secondServePointsWon / (totals.servePoints - totals.firstServesIn) * 100).toFixed(1) : '0.0',
    breakPointsSavedPercentage: totals.breakPointsFaced > 0 ? (totals.breakPointsSaved / totals.breakPointsFaced * 100).toFixed(1) : '0.0',
  };
}

export function PlayerComparison({ players, matches }: PlayerComparisonProps) {
  const [player1Id, setPlayer1Id] = useState<string>('');
  const [player2Id, setPlayer2Id] = useState<string>('');

  const playerOptions = useMemo(() => players.map(p => ({ value: p.id, label: `${p.firstName} ${p.lastName}` })), [players]);

  const player1 = useMemo(() => players.find(p => p.id === player1Id), [players, player1Id]);
  const player2 = useMemo(() => players.find(p => p.id === player2Id), [players, player2Id]);

  const player1Stats = useMemo(() => player1Id ? calculateStats(player1Id, matches) : null, [player1Id, matches]);
  const player2Stats = useMemo(() => player2Id ? calculateStats(player2Id, matches) : null, [player2Id, matches]);
  
  const comparisonData = [
    { metric: 'Country', p1: player1?.countryCode, p2: player2?.countryCode },
    { metric: 'Height (cm)', p1: player1?.height, p2: player2?.height },
    { metric: 'Plays', p1: player1?.hand === 'R' ? 'Right' : 'Left', p2: player2?.hand === 'R' ? 'Right' : 'Left'},
    { metric: 'W-L', p1: player1Stats ? `${player1Stats.wins}-${player1Stats.losses}` : '-', p2: player2Stats ? `${player2Stats.wins}-${player2Stats.losses}` : '-' },
    { metric: 'Aces', p1: player1Stats?.aces, p2: player2Stats?.aces },
    { metric: 'Double Faults', p1: player1Stats?.doubleFaults, p2: player2Stats?.doubleFaults },
    { metric: '1st Serve %', p1: player1Stats ? `${player1Stats.firstServePercentage}%` : '-', p2: player2Stats ? `${player2Stats.firstServePercentage}%` : '-' },
    { metric: '1st Serve Won %', p1: player1Stats ? `${player1Stats.firstServeWonPercentage}%` : '-', p2: player2Stats ? `${player2Stats.secondServeWonPercentage}%` : '-' },
    { metric: 'BP Saved %', p1: player1Stats ? `${player1Stats.breakPointsSavedPercentage}%` : '-', p2: player2Stats ? `${player2Stats.breakPointsSavedPercentage}%` : '-' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Combobox options={playerOptions} value={player1Id} onChange={setPlayer1Id} placeholder="Select Player 1" />
        <Combobox options={playerOptions} value={player2Id} onChange={setPlayer2Id} placeholder="Select Player 2" />
      </div>

      {(player1 || player2) && (
        <Card>
          <CardHeader>
            <CardTitle>Side-by-Side Comparison</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[200px]">Metric</TableHead>
                  <TableHead>{player1 ? `${player1.firstName} ${player1.lastName}` : 'Player 1'}</TableHead>
                  <TableHead>{player2 ? `${player2.firstName} ${player2.lastName}` : 'Player 2'}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {comparisonData.map(row => (
                  <TableRow key={row.metric}>
                    <TableCell className="font-medium">{row.metric}</TableCell>
                    <TableCell>{row.p1 ?? '-'}</TableCell>
                    <TableCell>{row.p2 ?? '-'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
