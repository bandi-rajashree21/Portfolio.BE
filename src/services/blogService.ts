/**
 * Blog Post Service
 * Business logic for blog operations
 */

import { getPrismaClient } from '../lib/prisma';
import { NotFoundError, ConflictError } from '../utils/errors';
import { CreateBlogPostInput } from '../types';
import { calculateReadTime } from '../utils/helpers';

export class BlogService {
  /**
   * Get paginated blog posts
   */
  static async getPosts(page: number, limit: number) {
    const prisma = getPrismaClient();
    const skip = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      prisma.blogPost.findMany({
        where: { published: true },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          slug: true,
          title: true,
          excerpt: true,
          tags: true,
          readTime: true,
          createdAt: true,
          author: {
            select: {
              name: true,
              avatar: true,
            },
          },
        },
      }),
      prisma.blogPost.count({ where: { published: true } }),
    ]);

    return {
      posts,
      total,
      pages: Math.ceil(total / limit),
    };
  }

  /**
   * Get single blog post by slug
   */
  static async getPostBySlug(slug: string) {
    const prisma = getPrismaClient();
    const post = await prisma.blogPost.findUnique({
      where: { slug },
      include: {
        author: {
          select: {
            name: true,
            avatar: true,
            bio: true,
          },
        },
      },
    });

    if (!post) {
      throw new NotFoundError('Blog post');
    }

    return post;
  }

  /**
   * Create a new blog post
   */
  static async createPost(userId: string, data: CreateBlogPostInput) {
    const prisma = getPrismaClient();
    // Check slug uniqueness
    const existing = await prisma.blogPost.findUnique({
      where: { slug: data.slug },
    });

    if (existing) {
      throw new ConflictError('Slug already exists');
    }

    // Calculate readTime if not provided
    const readTime = data.readTime || calculateReadTime(data.content);

    const post = await prisma.blogPost.create({
      data: {
        ...data,
        readTime,
        authorId: userId,
      },
      include: {
        author: {
          select: {
            name: true,
            avatar: true,
          },
        },
      },
    });

    return post;
  }

  /**
   * Update a blog post
   */
  static async updatePost(postId: string, userId: string, data: Partial<CreateBlogPostInput>) {
    const prisma = getPrismaClient();
    const post = await prisma.blogPost.findUnique({
      where: { id: postId },
    });

    if (!post) {
      throw new NotFoundError('Blog post');
    }

    // Check authorization (only author or admin can update)
    if (post.authorId !== userId) {
      throw new Error('Unauthorized: Only author can update this post');
    }

    // Calculate readTime if content is being updated
    const updateData = { ...data };
    if (data.content && !data.readTime) {
      updateData.readTime = calculateReadTime(data.content);
    }

    const updated = await prisma.blogPost.update({
      where: { id: postId },
      data: updateData,
    });

    return updated;
  }

  /**
   * Delete a blog post
   */
  static async deletePost(postId: string, userId: string) {
    const prisma = getPrismaClient();
    const post = await prisma.blogPost.findUnique({
      where: { id: postId },
    });

    if (!post) {
      throw new NotFoundError('Blog post');
    }

    if (post.authorId !== userId) {
      throw new Error('Unauthorized: Only author can delete this post');
    }

    await prisma.blogPost.delete({
      where: { id: postId },
    });
  }

  /**
   * Get all available tags
   */
  static async getTags() {
    const prisma = getPrismaClient();
    const posts = await prisma.blogPost.findMany({
      where: { published: true },
      select: { tags: true },
    });

    const allTags = new Set<string>();
    posts.forEach((post) => {
      post.tags.forEach((tag) => allTags.add(tag));
    });

    return Array.from(allTags).sort();
  }
}
