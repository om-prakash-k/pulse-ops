// Vercel serverless entry point. Vercel serves the web build as static files and
// routes /api/* and /health here (see vercel.json). It reuses the compiled
// Express app, so the API behaves exactly as `pnpm start` does locally. The
// dataset loads once per function instance, when this module is imported.
// The routing-param clean-up lives in apps/api/src/vercel.ts, where it is tested.
import { app } from '../apps/api/dist/app.js';
import { createVercelHandler } from '../apps/api/dist/vercel.js';

export default createVercelHandler(app);
