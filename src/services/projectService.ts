/**
 * Project Service
 * Business logic for project operations
 */

import { getPrismaClient } from '../lib/prisma';
import { NotFoundError, ConflictError } from '../utils/errors';
import { CreateProjectInput } from '../types';

export class ProjectService {
  /**
   * Get paginated projects
   */
  static async getProjects(page: number, limit: number, featured?: boolean) {
    const prisma = getPrismaClient();
    const skip = (page - 1) * limit;

    const where = featured ? { featured: true } : {};

    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          slug: true,
          title: true,
          description: true,
          category: true,
          technologies: true,
          featured: true,
          thumbnail: true,
          githubUrl: true,
          demoUrl: true,
          createdAt: true,
        },
      }),
      prisma.project.count({ where }),
    ]);

    return {
      projects,
      total,
      pages: Math.ceil(total / limit),
    };
  }

  /**
   * Get single project by slug
   */
  static async getProjectBySlug(slug: string) {
    const prisma = getPrismaClient();
    const project = await prisma.project.findUnique({
      where: { slug },
      include: {
        author: {
          select: {
            name: true,
            avatar: true,
          },
        },
      },
    });

    if (!project) {
      throw new NotFoundError('Project');
    }

    return project;
  }

  /**
   * Create a new project
   */
  static async createProject(userId: string, data: CreateProjectInput) {
    const prisma = getPrismaClient();
    // Check slug uniqueness
    const existing = await prisma.project.findUnique({
      where: { slug: data.slug },
    });

    if (existing) {
      throw new ConflictError('Slug already exists');
    }

    const project = await prisma.project.create({
      data: {
        ...data,
        authorId: userId,
      },
    });

    return project;
  }

  /**
   * Update a project
   */
  static async updateProject(projectId: string, userId: string, data: Partial<CreateProjectInput>) {
    const prisma = getPrismaClient();
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      throw new NotFoundError('Project');
    }

    if (project.authorId !== userId) {
      throw new Error('Unauthorized: Only author can update this project');
    }

    const updated = await prisma.project.update({
      where: { id: projectId },
      data,
    });

    return updated;
  }

  /**
   * Delete a project
   */
  static async deleteProject(projectId: string, userId: string) {
    const prisma = getPrismaClient();
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      throw new NotFoundError('Project');
    }

    if (project.authorId !== userId) {
      throw new Error('Unauthorized: Only author can delete this project');
    }

    await prisma.project.delete({
      where: { id: projectId },
    });
  }
}
