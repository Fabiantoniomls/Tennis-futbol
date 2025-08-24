import { getPlayers, getMatches } from '@/lib/data';
import { PlayerComparison } from './player-comparison';

export default async function ComparePage() {
  const players = await getPlayers();
  const matches = await getMatches();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Player Comparison</h1>
        <p className="text-muted-foreground">Select two players to compare their stats head-to-head.</p>
      </header>
      <PlayerComparison players={players} matches={matches} />
    </div>
  );
}
