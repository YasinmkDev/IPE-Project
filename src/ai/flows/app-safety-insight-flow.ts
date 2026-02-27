'use server';
/**
 * @fileOverview Provides AI-generated safety insights for applications, including general category and potential age appropriateness.
 *
 * - getAppSafetyInsight - A function that fetches safety insights for a given application.
 * - AppSafetyInsightInput - The input type for the getAppSafetyInsight function.
 * - AppSafetyInsightOutput - The return type for the getAppSafetyInsight function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AppSafetyInsightInputSchema = z.object({
  appName: z.string().describe("The name of the application."),
  packageName: z.string().describe("The package name (unique identifier) of the application."),
});
export type AppSafetyInsightInput = z.infer<typeof AppSafetyInsightInputSchema>;

const AppSafetyInsightOutputSchema = z.object({
  category: z.string().describe("The general category of the application (e.g., 'Social Media', 'Gaming', 'Education', 'Utility')."),
  ageAppropriateness: z.string().describe("The potential age appropriateness of the application (e.g., 'Ages 4+', 'Ages 7+', 'Ages 12+', 'Ages 17+')."),
  safetySummary: z.string().describe("A brief summary of potential safety concerns or benefits related to the app."),
});
export type AppSafetyInsightOutput = z.infer<typeof AppSafetyInsightOutputSchema>;

export async function getAppSafetyInsight(input: AppSafetyInsightInput): Promise<AppSafetyInsightOutput> {
  return appSafetyInsightFlow(input);
}

const prompt = ai.definePrompt({
  name: 'appSafetyInsightPrompt',
  input: { schema: AppSafetyInsightInputSchema },
  output: { schema: AppSafetyInsightOutputSchema },
  prompt: `You are an AI assistant specialized in providing safety insights for mobile applications. Given an application's name and package name, identify its general category and potential age appropriateness, along with a brief safety summary.

Application Name: {{{appName}}}
Package Name: {{{packageName}}}

Provide the information in JSON format, strictly adhering to the output schema.`, 
});

const appSafetyInsightFlow = ai.defineFlow(
  {
    name: 'appSafetyInsightFlow',
    inputSchema: AppSafetyInsightInputSchema,
    outputSchema: AppSafetyInsightOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('AI did not return a valid safety insight output.');
    }
    return output;
  }
);
