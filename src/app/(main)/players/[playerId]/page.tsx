import { getPlayerById, getPlayerMatches, getPlayerRankings } from '@/lib/data';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PlayerDetails } from './player-details';
import type { Match, MatchStats } from '@/lib/types';
import { Separator } from '@/components/ui/separator';

function calculateAge(birthDate: string | null) {
  if (!birthDate) return 'N/A';
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

function calculateCareerStats(matches: (Omit<Match, 'stats'> & { winnerStats?: MatchStats, loserStats?: MatchStats })[], playerId: string) {
    let wins = 0, losses = 0;
    const totals: Omit<Required<MatchStats>, 'returnPointsWon' | 'totalPointsWon'> & {returnPointsWon: number, totalPointsWon: number} = {
        aces: 0, doubleFaults: 0, servePoints: 0, firstServesIn: 0,
        firstServePointsWon: 0, secondServePointsWon: 0, breakPointsFaced: 0,
        breakPointsSaved: 0, returnPointsWon: 0, totalPointsWon: 0
    };

    for (const match of matches) {
        const isWinner = match.winnerId === playerId;
        if (isWinner) wins++; else losses++;
        
        const stats = isWinner ? match.winnerStats : match.loserStats;
        if (stats) {
            (Object.keys(totals) as Array<keyof typeof totals>).forEach(key => {
                totals[key] += stats[key] || 0;
            });
        }
    }
    
    const firstServePercentage = totals.servePoints > 0 ? (totals.firstServesIn / totals.servePoints * 100).toFixed(1) : '0.0';
    const firstServeWonPercentage = totals.firstServesIn > 0 ? (totals.firstServePointsWon / totals.firstServesIn * 100).toFixed(1) : '0.0';
    const secondServeWonPercentage = (totals.servePoints - totals.firstServesIn) > 0 ? (totals.secondServePointsWon / (totals.servePoints - totals.firstServesIn) * 100).toFixed(1) : '0.0';
    const breakPointsSavedPercentage = totals.breakPointsFaced > 0 ? (totals.breakPointsSaved / totals.breakPointsFaced * 100).toFixed(1) : '0.0';

    return {
        wins, losses,
        winLossRatio: losses > 0 ? (wins / losses).toFixed(2) : 'N/A',
        aces: totals.aces,
        doubleFaults: totals.doubleFaults,
        firstServePercentage,
        firstServeWonPercentage,
        secondServeWonPercentage,
        breakPointsSavedPercentage
    };
}


export default async function PlayerProfilePage({ params }: { params: { playerId: string } }) {
  const player = await getPlayerById(params.playerId);
  if (!player) {
    notFound();
  }

  const matches = await getPlayerMatches(params.playerId);
  const rankings = await getPlayerRankings(params.playerId);
  const careerStats = calculateCareerStats(matches, params.playerId);
  const age = calculateAge(player.birthDate);

  const recentMatches = matches.slice(0, 5);

  return (
    <div className="space-y-6">
      <header className="flex items-center gap-4">
        <Avatar className="h-20 w-20">
          <AvatarFallback className="text-3xl">{player.firstName.charAt(0)}{player.lastName.charAt(0)}</AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-4xl font-bold tracking-tight">{player.firstName} {player.lastName}</h1>
          <p className="text-xl text-muted-foreground">{player.countryCode} • {age} years old</p>
        </div>
      </header>
      
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
           <Card>
                <CardHeader><CardTitle>Career Statistics</CardTitle></CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                        <div>
                            <p className="text-2xl font-bold">{careerStats.wins} - {careerStats.losses}</p>
                            <p className="text-sm text-muted-foreground">Win/Loss</p>
                        </div>
                        <div>
                            <p className="text-2xl font-bold">{careerStats.aces}</p>
                            <p className="text-sm text-muted-foreground">Aces</p>
                        </div>
                        <div>
                            <p className="text-2xl font-bold">{careerStats.doubleFaults}</p>
                            <p className="text-sm text-muted-foreground">Double Faults</p>
                        </div>
                        <div>
                             <p className="text-2xl font-bold">{careerStats.firstServePercentage}%</p>
                            <p className="text-sm text-muted-foreground">1st Serve</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Recent Matches</CardTitle></CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Opponent</TableHead>
                      <TableHead>Tournament</TableHead>
                      <TableHead>Result</TableHead>
                      <TableHead>Score</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentMatches.map(async (match) => {
                      const isWinner = match.winnerId === player.id;
                      const opponentId = isWinner ? match.loserId : match.winnerId;
                      const opponent = await getPlayerById(opponentId);
                      return (
                        <TableRow key={match.id}>
                          <TableCell>{opponent ? `${opponent.firstName} ${opponent.lastName}` : 'N/A'}</TableCell>
                          <TableCell>{match.tourneyName}</TableCell>
                          <TableCell className={isWinner ? 'text-green-500' : 'text-red-500'}>
                            {isWinner ? 'Win' : 'Loss'}
                          </TableCell>
                          <TableCell>{match.score}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
        </div>

        <div className="space-y-6">
            <Card>
              <CardHeader><CardTitle>Biography</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                 <div className="flex justify-between"><span className="text-muted-foreground">Country</span><span>{player.countryCode}</span></div>
                 <Separator />
                 <div className="flex justify-between"><span className="text-muted-foreground">Birthdate</span><span>{player.birthDate ? new Date(player.birthDate).toLocaleDateString() : 'N/A'} ({age} years)</span></div>
                 <Separator />
                 <div className="flex justify-between"><span className="text-muted-foreground">Height</span><span>{player.height} cm</span></div>
                 <Separator />
                 <div className="flex justify-between"><span className="text-muted-foreground">Plays</span><span>{player.hand === 'R' ? 'Right-handed' : 'Left-handed'}</span></div>
              </CardContent>
            </Card>
        </div>
      </div>
      
      <PlayerDetails player={player} rankings={rankings} />
    </div>
  );
}
