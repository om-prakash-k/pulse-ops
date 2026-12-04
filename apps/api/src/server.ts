import { fileURLToPath } from 'node:url';
import express from 'express';
import { app } from './app.ts';
import { logger } from './logging/logger.ts';

const port = Number(process.env.PORT ?? 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}
const webDist = fileURLToPath(new URL('../../web/dist/', import.meta.url));
app.use(express.static(webDist));
app.listen(port, (error) => {
  if (error) throw error;
  logger.info({ port }, 'PulseOps API listening');
});
