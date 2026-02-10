'use server';
/**
 * @fileoverview This file initializes and configures the Genkit AI instance.
 * It sets up the Google AI plugin with the necessary API key from environment variables.
 * The exported `ai` object is used throughout the application to interact with Google AI models.
 */

import { genkit } from '@genkit-ai/core';
import { googleAI } from '@genkit-ai/google-genai';

export const ai = genkit({
  plugins: [
    googleAI(),
  ],
});
