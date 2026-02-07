import { genkit, configureGenkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { Dotprompt } from '@genkit-ai/dotprompt';

configureGenkit({
  plugins: [
    googleAI({
      apiKey: process.env.GEMINI_API_KEY,
    }),
    new Dotprompt(),
  ],
  logLevel: 'debug',
  enableTracingAndMetrics: true,
});

export { ai } from 'genkit';
