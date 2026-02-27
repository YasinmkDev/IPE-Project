'use server';
/**
 * @fileOverview A Genkit flow that generates personalized default app and website blocking policies
 * based on a child's age group, along with explanations for each recommendation.
 *
 * - generateChildProfilePolicy - A function that generates blocking policies.
 * - ChildProfilePolicyGeneratorInput - The input type for the generateChildProfilePolicy function.
 * - ChildProfilePolicyGeneratorOutput - The return type for the generateChildProfilePolicy function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ChildProfilePolicyGeneratorInputSchema = z.object({
  ageGroup: z.enum(['0-6', '7-12', '13+']).describe("The child's age group: '0-6', '7-12', or '13+'."),
});
export type ChildProfilePolicyGeneratorInput = z.infer<typeof ChildProfilePolicyGeneratorInputSchema>;

const RecommendationSchema = z.object({
  type: z.enum(['app', 'website']).describe('The type of content to block (app or website).'),
  category: z.string().describe('The category of the app or website to block (e.g., "Social Media", "Adult Content").'),
  explanation: z.string().describe('A brief explanation for why this category is recommended for blocking.'),
});

const ChildProfilePolicyGeneratorOutputSchema = z.object({
  recommendations: z.array(RecommendationSchema).describe('A list of recommended app and website blocking policies with explanations.'),
});
export type ChildProfilePolicyGeneratorOutput = z.infer<typeof ChildProfilePolicyGeneratorOutputSchema>;

export async function generateChildProfilePolicy(
  input: ChildProfilePolicyGeneratorInput
): Promise<ChildProfilePolicyGeneratorOutput> {
  return childProfilePolicyGeneratorFlow(input);
}

const policyPrompt = ai.definePrompt({
  name: 'childProfilePolicyPrompt',
  input: {schema: ChildProfilePolicyGeneratorInputSchema},
  output: {schema: ChildProfilePolicyGeneratorOutputSchema},
  prompt: `You are an expert in child development and online safety. Your task is to generate a personalized default set of recommended app and website categories to block for a child based on their age group. For each recommendation, provide a brief explanation tailored to that age group.

Consider the developmental stage, common online risks, and appropriate content for the given age group.

Age Group: {{{ageGroup}}}

Generate the recommendations as a JSON array of objects, where each object has 'type' (either 'app' or 'website'), 'category' (e.g., "Social Media", "Gaming (Violent)", "Adult Content", "Gambling"), and 'explanation'.

Example for '0-6' age group:
[
  {
    "type": "website",
    "category": "Adult Content",
    "explanation": "Children in this age group are highly vulnerable and should be protected from all inappropriate adult material."
  },
  {
    "type": "app",
    "category": "Social Media",
    "explanation": "Social media platforms are not suitable for young children due to developmental stages and exposure to unmonitored content."
  }
]
`,
});

const childProfilePolicyGeneratorFlow = ai.defineFlow(
  {
    name: 'childProfilePolicyGeneratorFlow',
    inputSchema: ChildProfilePolicyGeneratorInputSchema,
    outputSchema: ChildProfilePolicyGeneratorOutputSchema,
  },
  async input => {
    const {output} = await policyPrompt(input);
    return output!;
  }
);
