/**
 * Blog Routes
 */

import { Hono } from 'hono';
import { BlogController } from '../controllers/blogController';
import { authMiddleware } from '../middleware/auth';

const blogRoutes = new Hono();

// Public routes
blogRoutes.get('/posts', BlogController.getPosts);
blogRoutes.get('/posts/:slug', BlogController.getPostBySlug);
blogRoutes.get('/tags', BlogController.getTags);

// Protected routes (require authentication)
blogRoutes.post('/posts', authMiddleware, BlogController.createPost);
blogRoutes.patch('/posts/:id', authMiddleware, BlogController.updatePost);
blogRoutes.delete('/posts/:id', authMiddleware, BlogController.deletePost);

export default blogRoutes;
