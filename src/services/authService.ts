/**
 * Authentication Service
 * Business logic for authentication operations
 * Uses bcryptjs and jose for Cloudflare Workers compatibility
 */

import * as bcryptjs from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { getPrismaClient } from '../lib/prisma';
import { UnauthorizedError, ValidationError, ConflictError } from '../utils/errors';

// Convert JWT secret to Uint8Array for jose
const getSecretKey = (secret: string): Uint8Array => {
  return new TextEncoder().encode(secret);
};

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name?: string;
    role: string;
  };
}

export class AuthService {
  /**
   * Login with email and password
   */
  static async login(data: LoginInput, jwtSecret: string): Promise<AuthResponse> {
    const prisma = getPrismaClient();
    const { email, password } = data;

    if (!email || !password) {
      throw new ValidationError('Email and password are required');
    }

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Compare password
    const isPasswordValid = await bcryptjs.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Generate JWT token using jose
    const token = await new SignJWT({
      sub: user.id,
      email: user.email,
      role: user.role,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setExpirationTime('7d')
      .sign(getSecretKey(jwtSecret));

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name || undefined,
        role: user.role,
      },
    };
  }

  /**
   * Register a new user (admin only feature)
   */
  static async register(email: string, password: string, name?: string) {
    const prisma = getPrismaClient();
    const existing = await prisma.user.findUnique({
      where: { email },
    });

    if (existing) {
      throw new ConflictError('User with this email already exists');
    }

    // Hash password with bcryptjs
    const hashedPassword = await bcryptjs.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: 'USER',
      },
    });

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };
  }

  /**
   * Verify JWT token
   */
  static async verifyToken(token: string, jwtSecret: string) {
    try {
      const verified = await jwtVerify(token, getSecretKey(jwtSecret));
      return {
        sub: verified.payload.sub as string,
        email: verified.payload.email as string,
        role: verified.payload.role as string,
        iat: verified.payload.iat as number,
        exp: verified.payload.exp as number,
      };
    } catch (error) {
      throw new UnauthorizedError('Invalid or expired token');
    }
  }
}
