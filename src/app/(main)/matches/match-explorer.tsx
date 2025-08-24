"use client";

import React, { useState, useTransition, useMemo } from 'react';
import type { Match, Player, MatchStats } from '@/lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { analyzeMatch, AnalyzeMatchOutput } from '@/ai/flows/match-insights';
import { useToast } from '@/hooks/use-toast';
import { LoaderCircle, Sparkles } from 'lucide-react';
import { Combobox } from '@/components/combobox';
import { Input } from '@/components/ui/input';

type MatchWithPlayers = (Omit<Match, 'stats'> & { winnerStats?: MatchStats, loserStats?: MatchStats, winner: Player | undefined; loser: Player | undefined });

type MatchExplorerProps = {
  initialMatches: MatchWithPlayers[];
  players: Player[];
};

export function MatchExplorer({ initialMatches, players }: MatchExplorerProps) {
  const [selectedMatch, setSelectedMatch] = useState<MatchWithPlayers | null>(null);
  const [analysis, setAnalysis] = useState<AnalyzeMatchOutput | null>(null);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const [yearFilter, setYearFilter] = useState('');
  const [playerFilter, setPlayerFilter] = useState('');

  const playerOptions = useMemo(() => players.map(p => ({ value: p.id, label: `${p.firstName} ${p.lastName}` })), [players]);

  const filteredMatches = useMemo(() => {
    return initialMatches.filter(match => {
      const yearMatch = yearFilter ? new Date(match.tourneyDate!).getFullYear().toString() === yearFilter : true;
      const playerInvolved = playerFilter ? match.winnerId === playerFilter || match.loserId === playerFilter : true;
      return yearMatch && playerInvolved;
    });
  }, [initialMatches, yearFilter, playerFilter]);

  const handleAnalysis = (match: MatchWithPlayers) => {
    setSelectedMatch(match);
    setAnalysis(null);
    startTransition(async () => {
      if (!match.winner || !match.loser) {
        toast({ variant: 'destructive', title: 'Error', description: 'Player data not found.' });
        return;
      }
      
      const matchDetails = `
        Tournament: ${match.tourneyName}, ${new Date(match.tourneyDate!).getFullYear()}
        Round: ${match.round}
        Surface: ${match.surface}
        Score: ${match.score}
        Winner: ${match.winnerName}
        Loser: ${match.loserName}
      `;

      try {
        const result = await analyzeMatch({
          player1Id: match.winnerId,
          player2Id: match.loserId,
          matchDate: match.tourneyDate!,
          matchDetails,
        });
        setAnalysis(result);
      } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to generate match analysis.' });
      }
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row gap-4">
        <Input 
          placeholder="Filter by year (e.g., 2023)"
          value={yearFilter}
          onChange={(e) => setYearFilter(e.target.value)}
          className="max-w-xs"
        />
        <Combobox
          options={playerOptions}
          value={playerFilter}
          onChange={setPlayerFilter}
          placeholder="Filter by player"
          searchPlaceholder="Search for a player..."
          emptyPlaceholder="No players found."
          className="max-w-xs"
        />
      </div>
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tournament</TableHead>
              <TableHead>Winner</TableHead>
              <TableHead>Loser</TableHead>
              <TableHead>Score</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredMatches.map(match => (
              <TableRow key={match.id}>
                <TableCell>
                  <div className="font-medium">{match.tourneyName}</div>
                  <div className="text-sm text-muted-foreground">{match.tourneyDate ? new Date(match.tourneyDate).getFullYear() : ''} - {match.surface}</div>
                </TableCell>
                <TableCell>{match.winner?.firstName} {match.winner?.lastName}</TableCell>
                <TableCell>{match.loser?.firstName} {match.loser?.lastName}</TableCell>
                <TableCell>{match.score}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => handleAnalysis(match)}>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Analyze
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!selectedMatch} onOpenChange={(open) => !open && setSelectedMatch(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Match Analysis</DialogTitle>
            <DialogDescription>AI-powered insights for the match.</DialogDescription>
          </DialogHeader>
          <div className="prose prose-sm max-w-none dark:prose-invert">
            {isPending && (
              <div className="flex items-center justify-center p-8">
                <LoaderCircle className="h-8 w-8 animate-spin text-primary" />
                <p className="ml-4">Generating analysis...</p>
              </div>
            )}
            {analysis && <p>{analysis.analysis}</p>}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
