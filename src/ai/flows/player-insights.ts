'use server';
/**
 * @fileOverview Provides AI-powered insights into a tennis player's career.
 *
 * - playerInsights - A function that generates a summary of a player's career highlights, strengths, and weaknesses.
 * - PlayerInsightsInput - The input type for the playerInsights function.
 * - PlayerInsightsOutput - The return type for the playerInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PlayerInsightsInputSchema = z.object({
  playerName: z.string().describe('The name of the tennis player to analyze.'),
});
export type PlayerInsightsInput = z.infer<typeof PlayerInsightsInputSchema>;

const PlayerInsightsOutputSchema = z.object({
  summary: z.string().describe('A summary of the player\'s career highlights, strengths, and weaknesses.'),
});
export type PlayerInsightsOutput = z.infer<typeof PlayerInsightsOutputSchema>;

export async function playerInsights(input: PlayerInsightsInput): Promise<PlayerInsightsOutput> {
  return playerInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'playerInsightsPrompt',
  input: {schema: PlayerInsightsInputSchema},
  output: {schema: PlayerInsightsOutputSchema},
  prompt: `Provide a summary of the career highlights, strengths, and weaknesses of tennis player {{playerName}}, based on available data. Focus on key achievements, playing style, and areas for improvement.`,
});

const playerInsightsFlow = ai.defineFlow(
  {
    name: 'playerInsightsFlow',
    inputSchema: PlayerInsightsInputSchema,
    outputSchema: PlayerInsightsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
