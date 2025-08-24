import { getMatches, getPlayers } from '@/lib/data';
import { MatchExplorer } from './match-explorer';
import type { Player } from '@/lib/types';

export default async function MatchesPage() {
  const matchesData = await getMatches();
  const players = await getPlayers();

  const matchesWithPlayers = matchesData.map(match => {
    const winner = players.find(p => p.id === match.winnerId);
    const loser = players.find(p => p.id === match.loserId);
    return { ...match, winner, loser };
  });
  
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Match Explorer</h1>
        <p className="text-muted-foreground">Find and analyze ATP match results.</p>
      </header>
      <MatchExplorer initialMatches={matchesWithPlayers} players={players} />
    </div>
  );
}
