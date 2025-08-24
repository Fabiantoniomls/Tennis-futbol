"use client";

import React, { useState, useTransition } from "react";
import { playerInsights } from "@/ai/flows/player-insights";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Lightbulb, LoaderCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Player, Ranking } from "@/lib/types";
import { BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, Bar, ResponsiveContainer } from 'recharts';
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";

type PlayerDetailsProps = {
  player: Player;
  rankings: Ranking[];
};

export function PlayerDetails({ player, rankings }: PlayerDetailsProps) {
  const [isPending, startTransition] = useTransition();
  const [insights, setInsights] = useState<string | null>(null);
  const { toast } = useToast();

  const handleGenerateInsights = () => {
    startTransition(async () => {
      const result = await playerInsights({ playerName: `${player.firstName} ${player.lastName}` });
      if (result.summary) {
        setInsights(result.summary);
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Could not generate insights for this player.",
        });
      }
    });
  };
  
  const chartData = rankings.map(r => ({
    date: new Date(r.rankingDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short' }),
    rank: r.rank,
    points: r.points,
  }));

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Ranking History</CardTitle>
          <CardDescription>Player rank and points over time.</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={{}} className="h-[300px] w-full">
            <ResponsiveContainer>
              <BarChart data={chartData}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis yAxisId="left" orientation="left" stroke="var(--color-rank)" reversed={true} domain={['dataMin - 5', 'dataMax + 5']} />
                <YAxis yAxisId="right" orientation="right" stroke="var(--color-points)" />
                <Tooltip content={<ChartTooltipContent />} />
                <Legend />
                <Bar yAxisId="left" dataKey="rank" fill="hsl(var(--primary))" name="Rank" />
                <Bar yAxisId="right" dataKey="points" fill="hsl(var(--accent))" name="Points" />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>AI Player Insights</CardTitle>
          <CardDescription>Generate AI-powered insights on the player's career, strengths, and weaknesses.</CardDescription>
        </CardHeader>
        <CardContent>
          {insights ? (
            <div className="prose prose-sm max-w-none text-card-foreground">{insights}</div>
          ) : (
            <div className="flex justify-center">
              <Button onClick={handleGenerateInsights} disabled={isPending}>
                {isPending ? (
                  <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Lightbulb className="mr-2 h-4 w-4" />
                )}
                Generate Insights
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
