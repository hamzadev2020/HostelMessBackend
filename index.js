import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import app from './app.js';

dotenv.config();

const PORT = process.env.PORT || 5000;
const __filename = fileURLToPath(import.meta.url);

// Export app for Vercel Serverless Function (api/index.js) & testing
export default app;

// Listen only when run directly as a standalone Node server (not on Vercel serverless)
const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectRun && !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`🚀 Rehman Mess MVC Backend running on http://localhost:${PORT}`);
  });
}
