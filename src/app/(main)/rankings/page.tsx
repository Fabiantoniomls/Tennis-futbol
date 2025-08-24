import { getRankings, getPlayers } from '@/lib/data';
import { RankingsExplorer } from './rankings-explorer';

export default async function RankingsPage() {
  const rankingsData = await getRankings();
  const players = await getPlayers();

  const rankingsWithPlayers = rankingsData.map(r => {
    const player = players.find(p => p.id === r.playerId);
    return { ...r, player };
  });

  const uniqueDates = [...new Set(rankingsData.map(r => r.rankingDate))].sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Historical Rankings</h1>
        <p className="text-muted-foreground">Explore ATP rankings from different eras.</p>
      </header>
      <RankingsExplorer rankings={rankingsWithPlayers} dates={uniqueDates} />
    </div>
  );
}
