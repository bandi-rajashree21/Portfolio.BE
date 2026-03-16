/**
 * Auth Controller
 * HTTP request handlers for authentication endpoints
 */

import { Context } from 'hono';
import { AuthService, LoginInput } from '../services/authService';
import { createSuccessResponse } from '../utils/helpers';
import { ValidationError } from '../utils/errors';

export class AuthController {
  /**
   * POST /api/auth/login
   * Login with email and password, returns JWT token
   */
  static async login(c: Context) {
    const body = await c.req.json();

    // Basic validation
    if (!body.email || !body.password) {
      throw new ValidationError('Email and password are required');
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
      throw new ValidationError('Invalid email format');
    }

    if (body.password.length < 6) {
      throw new ValidationError('Password must be at least 6 characters');
    }

    const loginData: LoginInput = {
      email: body.email,
      password: body.password,
    };

    const jwtSecret = c.env.JWT_SECRET || 'your-secret-key-change-in-production';
    const result = await AuthService.login(loginData, jwtSecret);

    return c.json(
      createSuccessResponse(result, 'Login successful'),
      200
    );
  }

  /**
   * POST /api/auth/register
   * Register a new user
   */
  static async register(c: Context) {
    const body = await c.req.json();

    if (!body.email || !body.password) {
      throw new ValidationError('Email and password are required');
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
      throw new ValidationError('Invalid email format');
    }

    if (body.password.length < 8) {
      throw new ValidationError('Password must be at least 8 characters');
    }

    const user = await AuthService.register(
      body.email,
      body.password,
      body.name
    );

    return c.json(
      createSuccessResponse(user, 'User registered successfully'),
      201
    );
  }
}
