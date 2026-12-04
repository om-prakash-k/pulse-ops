// Vercel serverless entry point. Vercel serves the web build as static files and
// routes /api/* and /health here (see vercel.json). It reuses the compiled
// Express app, so the API behaves exactly as `pnpm start` does locally. The
// dataset loads once per function instance, when this module is imported.
import { app } from '../apps/api/dist/app.js';

export default app;
