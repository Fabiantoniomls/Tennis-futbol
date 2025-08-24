"use client";

import React, { useState, useMemo } from 'react';
import type { Ranking, Player } from '@/lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type RankingsExplorerProps = {
  rankings: (Ranking & { player: Player | undefined })[];
  dates: string[];
};

export function RankingsExplorer({ rankings, dates }: RankingsExplorerProps) {
  const [selectedDate, setSelectedDate] = useState<string>(dates[0] || '');

  const filteredRankings = useMemo(() => {
    return rankings.filter(r => r.rankingDate === selectedDate).sort((a,b) => a.rank - b.rank);
  }, [rankings, selectedDate]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <label htmlFor="date-select" className="font-medium">Select Ranking Date:</label>
        <Select value={selectedDate} onValueChange={setSelectedDate}>
            <SelectTrigger id="date-select" className="w-[280px]">
                <SelectValue placeholder="Select a date" />
            </SelectTrigger>
            <SelectContent>
                {dates.map(date => (
                    <SelectItem key={date} value={date}>
                        {new Date(date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Rank</TableHead>
              <TableHead>Player</TableHead>
              <TableHead>Country</TableHead>
              <TableHead className="text-right">Points</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredRankings.map(r => (
              <TableRow key={r.playerId}>
                <TableCell className="font-bold">{r.rank}</TableCell>
                <TableCell>{r.player ? `${r.player.firstName} ${r.player.lastName}` : 'Unknown Player'}</TableCell>
                <TableCell>{r.player?.countryCode}</TableCell>
                <TableCell className="text-right">{r.points?.toLocaleString() || 'N/A'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
