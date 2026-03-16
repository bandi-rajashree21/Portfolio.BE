/**
 * Main Application Entry Point
 * For Cloudflare Workers
 */

import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger as honoLogger } from 'hono/logger';

import { errorHandler } from './middleware/errorHandler';
import { logger } from './middleware/logger';
import { setRuntimeBindings } from './lib/runtimeEnv';

import authRoutes from './routes/auth';
import blogRoutes from './routes/blog';
import projectRoutes from './routes/projects';
import contactRoutes from './routes/contact';
import healthRoutes from './routes/health';

type Env = {
  DATABASE_URL?: string;
  DIRECT_URL?: string;
  JWT_SECRET?: string;
  FRONTEND_URL?: string;
  NODE_ENV?: string;
};

const app = new Hono<{ Bindings: Env }>();

// Middleware
app.use('*', cors({
  origin: "*",
  credentials: true,
  maxAge: 600,
}));

app.use('*', async (c, next) => {
  setRuntimeBindings(c.env);
  await next();
});

app.use('*', honoLogger());
app.use('*', logger);
app.use('*', errorHandler);

// Routes
app.route('/api/auth', authRoutes);
app.route('/api/blog', blogRoutes);
app.route('/api/projects', projectRoutes);
app.route('/api/contact', contactRoutes);
app.route('/api', healthRoutes);

// 404 Handler
app.notFound((c) => {
  return c.json(
    {
      success: false,
      error: 'NOT_FOUND',
      message: 'Endpoint not found',
      statusCode: 404,
    },
    404
  );
});

console.log(`
╔════════════════════════════════════════════╗
║     Portfolio Backend API initialized      ║
║        Running on Cloudflare Workers       ║
╚════════════════════════════════════════════╝

API Routes:
  POST   /api/auth/login (public)
  POST   /api/auth/register (public)

  GET    /api/health (public)
  GET    /api/blog/posts (public)
  GET    /api/blog/posts/:slug (public)
  POST   /api/blog/posts (protected)
  PATCH  /api/blog/posts/:id (protected)
  DELETE /api/blog/posts/:id (protected)
  GET    /api/blog/tags (public)

  GET    /api/projects (public)
  GET    /api/projects/:slug (public)
  POST   /api/projects (protected)
  PATCH  /api/projects/:id (protected)
  DELETE /api/projects/:id (protected)

  POST   /api/contact (public)
  GET    /api/contact/messages (admin only)
  PATCH  /api/contact/messages/:id/read (admin only)
`);

// Export for Cloudflare Workers
export default app;
