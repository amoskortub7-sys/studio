'use server';
/**
 * @fileoverview This file initializes and configures the Groq AI instance.
 * It sets up the Groq client with the necessary API key from environment variables.
 * The exported `groq` object is used throughout the application to interact with Groq models.
 */

import Groq from 'groq-sdk';

const apiKey = process.env.GROQ_API_KEY;

if (!apiKey) {
  // In a server component, this won't block startup but will cause errors at runtime.
  // The console warning is appropriate for development.
  console.warn("GROQ_API_KEY is not set. AI features will not work.");
}

// Initialize the client, even if the key is missing,
// to prevent crashes on import. The API calls themselves will fail.
export const groq = new Groq({
  apiKey: apiKey,
});
