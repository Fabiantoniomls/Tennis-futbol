// MatchInsights flow provides GenAI-powered analysis of a specific tennis match between two players.
// - analyzeMatch - Analyzes a specific tennis match and returns insights.
// - AnalyzeMatchInput - Input type for the analyzeMatch function.
// - AnalyzeMatchOutput - Output type for the analyzeMatch function.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeMatchInputSchema = z.object({
  player1Id: z.string().describe('The ID of the first player.'),
  player2Id: z.string().describe('The ID of the second player.'),
  matchDate: z.string().describe('The date of the match (YYYY-MM-DD).'),
  matchDetails: z.string().describe('Detailed information about the match.'),
});

export type AnalyzeMatchInput = z.infer<typeof AnalyzeMatchInputSchema>;

const AnalyzeMatchOutputSchema = z.object({
  analysis: z.string().describe('GenAI-powered analysis of the match, including key moments, stats, and potential turning points.'),
});

export type AnalyzeMatchOutput = z.infer<typeof AnalyzeMatchOutputSchema>;

export async function analyzeMatch(input: AnalyzeMatchInput): Promise<AnalyzeMatchOutput> {
  return analyzeMatchFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeMatchPrompt',
  input: {schema: AnalyzeMatchInputSchema},
  output: {schema: AnalyzeMatchOutputSchema},
  prompt: `You are an expert tennis analyst. Provide a detailed analysis of the tennis match between player with ID {{{player1Id}}} and player with ID {{{player2Id}}} on {{{matchDate}}}.\n\nUse the following match details to provide key moments, stats, and potential turning points:\n{{{matchDetails}}}`,
});

const analyzeMatchFlow = ai.defineFlow(
  {
    name: 'analyzeMatchFlow',
    inputSchema: AnalyzeMatchInputSchema,
    outputSchema: AnalyzeMatchOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
