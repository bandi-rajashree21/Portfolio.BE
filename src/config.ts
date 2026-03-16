/**
 * Application Configuration
 * Compatible with both Node.js and Cloudflare Workers
 */

// Safely get environment variables
const getEnv = (key: string, defaultValue: string = ''): string => {
  // Check if we're in Node.js environment
  if (typeof process !== 'undefined' && process.env) {
    return process.env[key] || defaultValue;
  }
  // In Cloudflare Workers, env vars are passed via context bindings
  // This will be handled in Hono middleware
  return defaultValue;
};

export const config = {
  // Server
  port: parseInt(getEnv('PORT', '3000'), 10),
  nodeEnv: getEnv('NODE_ENV', 'development'),

  // Frontend
  frontendUrl: getEnv('FRONTEND_URL', 'http://localhost:5173'),

  // JWT
  jwtSecret: getEnv('JWT_SECRET', 'your-secret-key-change-in-production'),
  jwtExpiration: '24h',

  // Database
  database: {
    url: getEnv('DATABASE_URL', ''),
  },

  // Logging
  debug: getEnv('DEBUG', 'false') === 'true',
};

export const isDevelopment = config.nodeEnv === 'development';
export const isProduction = config.nodeEnv === 'production';
