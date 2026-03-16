/**
 * Authentication Routes
 * Public endpoints for login and registration
 */

import { Hono } from 'hono';
import { AuthController } from '../controllers/authController';

const app = new Hono();

/**
 * POST /api/auth/login
 * Login with email and password, receive JWT token
 * No authentication required
 */
app.post('/login', AuthController.login);

/**
 * POST /api/auth/register
 * Register a new user account
 * No authentication required
 */
app.post('/register', AuthController.register);

export default app;
