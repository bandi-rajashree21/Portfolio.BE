import { Context, Next } from 'hono';
import { UnauthorizedError } from '../utils/errors';
import { AuthService } from '../services/authService';

/**
 * Protected Route Middleware
 * Verify JWT token and set user context
 */
export const authMiddleware = async (c: Context, next: Next) => {
  const auth = c.req.header('Authorization');

  if (!auth || !auth.startsWith('Bearer ')) {
    throw new UnauthorizedError('Missing or invalid authorization header');
  }

  const token = auth.substring(7);

  try {
    const jwtSecret = c.env.JWT_SECRET || 'your-secret-key-change-in-production';
    const decoded = await AuthService.verifyToken(token, jwtSecret);
    
    // Set user info in context for controllers to access
    c.set('userId', decoded.sub);
    c.set('userEmail', decoded.email);
    c.set('userRole', decoded.role);
    
    await next();
  } catch (error) {
    throw new UnauthorizedError('Invalid or expired token');
  }
};
