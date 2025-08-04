// Summarize the request to provide a clear understanding of the script's intent and potential impact.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeRequestInputSchema = z.object({
  code: z.string().describe('The JavaScript code to be summarized.'),
});
export type SummarizeRequestInput = z.infer<typeof SummarizeRequestInputSchema>;

const SummarizeRequestOutputSchema = z.object({
  summary: z.string().describe('A summary of the JavaScript code.'),
});
export type SummarizeRequestOutput = z.infer<typeof SummarizeRequestOutputSchema>;

export async function summarizeRequest(input: SummarizeRequestInput): Promise<SummarizeRequestOutput> {
  return summarizeRequestFlow(input);
}

const summarizeRequestPrompt = ai.definePrompt({
  name: 'summarizeRequestPrompt',
  input: {schema: SummarizeRequestInputSchema},
  output: {schema: SummarizeRequestOutputSchema},
  prompt: `You are an AI assistant that summarizes JavaScript code.

  Please provide a concise summary of the following JavaScript code:
  \n
  {{code}}
  \n
  Summary: `,
});

const summarizeRequestFlow = ai.defineFlow(
  {
    name: 'summarizeRequestFlow',
    inputSchema: SummarizeRequestInputSchema,
    outputSchema: SummarizeRequestOutputSchema,
  },
  async input => {
    const {output} = await summarizeRequestPrompt(input);
    return output!;
  }
);
