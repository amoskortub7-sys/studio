import {genkit} from 'genkit';
import { config } from 'dotenv';

config();

// AI functionality is temporarily disabled to resolve installation issues.
export const ai = genkit({
  plugins: [],
});
