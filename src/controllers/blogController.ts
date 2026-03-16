/**
 * Blog Post Controller
 * HTTP request handlers for blog endpoints
 */

import { Context } from 'hono';
import { BlogService } from '../services/blogService';
import { validateInput, createBlogPostSchema, updateBlogPostSchema } from '../utils/validators';
import { createSuccessResponse, createPaginatedResponse } from '../utils/helpers';
import { ValidationError, UnauthorizedError } from '../utils/errors';
import { CreateBlogPostInput } from '../types';
import { getPrismaClient } from '../lib/prisma';

export class BlogController {
  /**
   * GET /api/blog/posts
   * Get all published blog posts with pagination
   */
  static async getPosts(c: Context) {
    const page = Number(c.req.query('page')) || 1;
    const limit = Number(c.req.query('limit')) || 10;

    if (page < 1 || limit < 1 || limit > 100) {
      throw new ValidationError('Invalid pagination parameters');
    }

    const result = await BlogService.getPosts(page, limit);

    return c.json(
      createPaginatedResponse(result.posts, page, limit, result.total)
    );
  }

  /**
   * GET /api/blog/posts/:slug
   * Get single blog post by slug
   */
  static async getPostBySlug(c: Context) {
    const slug = c.req.param('slug');

    if (!slug) {
      throw new ValidationError('Slug is required');
    }

    const post = await BlogService.getPostBySlug(slug);

    return c.json(createSuccessResponse(post));
  }

  /**
   * POST /api/blog/posts
   * Create a new blog post (protected)
   */
  static async createPost(c: Context) {
    const prisma = getPrismaClient();
    // Get admin user from database (for development/testing)
    const adminUser = await prisma.user.findFirst({
      where: { role: 'ADMIN' },
    });

    if (!adminUser) {
      throw new UnauthorizedError('No admin user found. Please seed the database.');
    }

    const body = await c.req.json();
    const validated = validateInput(createBlogPostSchema, body) as CreateBlogPostInput;

    const post = await BlogService.createPost(adminUser.id, validated);

    return c.json(
      createSuccessResponse(post, 'Blog post created successfully'),
      201
    );
  }

  /**
   * PATCH /api/blog/posts/:id
   * Update a blog post (protected)
   */
  static async updatePost(c: Context) {
    const prisma = getPrismaClient();
    const postId = c.req.param('id');

    if (!postId) {
      throw new ValidationError('Post ID is required');
    }

    // Get admin user from database (for development/testing)
    const adminUser = await prisma.user.findFirst({
      where: { role: 'ADMIN' },
    });

    if (!adminUser) {
      throw new UnauthorizedError('No admin user found. Please seed the database.');
    }

    const body = await c.req.json();
    const validated = validateInput(updateBlogPostSchema, body) as Partial<CreateBlogPostInput>;

    const post = await BlogService.updatePost(postId, adminUser.id, validated);

    return c.json(createSuccessResponse(post, 'Blog post updated successfully'));
  }

  /**
   * DELETE /api/blog/posts/:id
   * Delete a blog post (protected)
   */
  static async deletePost(c: Context) {
    const prisma = getPrismaClient();
    const postId = c.req.param('id');

    if (!postId) {
      throw new ValidationError('Post ID is required');
    }

    // Get admin user from database (for development/testing)
    const adminUser = await prisma.user.findFirst({
      where: { role: 'ADMIN' },
    });

    if (!adminUser) {
      throw new UnauthorizedError('No admin user found. Please seed the database.');
    }

    await BlogService.deletePost(postId, adminUser.id);

    return c.json(
      createSuccessResponse(null, 'Blog post deleted successfully'),
      200
    );
  }

  /**
   * GET /api/blog/tags
   * Get all available tags
   */
  static async getTags(c: Context) {
    const tags = await BlogService.getTags();

    return c.json(createSuccessResponse(tags));
  }
}
