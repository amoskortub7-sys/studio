'use server';
/**
 * @fileoverview This file initializes and configures the Anthropic AI instance.
 * It sets up the Anthropic client with the necessary API key from environment variables.
 * The exported `anthropic` object is used throughout the application to interact with Claude models.
 */

import Anthropic from '@anthropic-ai/sdk';

const apiKey = process.env.ANTHROPIC_API_KEY;

if (!apiKey) {
  // In a server component, this won't block startup but will cause errors at runtime.
  // The console warning is appropriate for development.
  console.warn("ANTHROPIC_API_KEY is not set. AI features will not work.");
}

// Initialize the client, even if the key is missing,
// to prevent crashes on import. The API calls themselves will fail.
export const anthropic = new Anthropic({
  apiKey: apiKey,
});
