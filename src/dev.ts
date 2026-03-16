/**
 * Development Server Entry Point
 * Only used for local development with npm run dev
 * For Cloudflare Workers, index.ts is used
 */

import { serve } from '@hono/node-server';
import app from './index';

const PORT = process.env.PORT || 3000;

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is missing. Make sure Portfolio B.E/.env is present and loaded.');
}

const port = Number(PORT);
serve({
  fetch: app.fetch,
  port: port,
  hostname: '0.0.0.0',
});

console.log(`
╔════════════════════════════════════════════╗
║     Portfolio Backend API Running          ║
╚════════════════════════════════════════════╝

🚀 Server running at: http://localhost:${port}
📍 Base URL: http://localhost:${port}/api
🌐 Environment: development
`);
