/**
 * Project Controller
 * HTTP request handlers for project endpoints
 */

import { Context } from 'hono';
import { ProjectService } from '../services/projectService';
import { validateInput, createProjectSchema, updateProjectSchema } from '../utils/validators';
import { createSuccessResponse, createPaginatedResponse } from '../utils/helpers';
import { ValidationError, UnauthorizedError } from '../utils/errors';
import { CreateProjectInput } from '../types';
import { getPrismaClient } from '../lib/prisma';

export class ProjectController {
  /**
   * GET /api/projects
   * Get all projects with pagination
   */
  static async getProjects(c: Context) {
    const page = Number(c.req.query('page')) || 1;
    const limit = Number(c.req.query('limit')) || 10;
    const featured = c.req.query('featured') === 'true';

    if (page < 1 || limit < 1 || limit > 100) {
      throw new ValidationError('Invalid pagination parameters');
    }

    const result = await ProjectService.getProjects(page, limit, featured);

    return c.json(
      createPaginatedResponse(result.projects, page, limit, result.total)
    );
  }

  /**
   * GET /api/projects/:slug
   * Get single project by slug
   */
  static async getProjectBySlug(c: Context) {
    const slug = c.req.param('slug');

    if (!slug) {
      throw new ValidationError('Slug is required');
    }

    const project = await ProjectService.getProjectBySlug(slug);

    return c.json(createSuccessResponse(project));
  }

  /**
   * POST /api/projects
   * Create a new project (protected)
   */
  static async createProject(c: Context) {
    const prisma = getPrismaClient();
    // Get admin user from database (for development/testing)
    const adminUser = await prisma.user.findFirst({
      where: { role: 'ADMIN' },
    });

    if (!adminUser) {
      throw new UnauthorizedError('No admin user found. Please seed the database.');
    }

    const body = await c.req.json();
    const validated = validateInput(createProjectSchema, body) as CreateProjectInput;

    const project = await ProjectService.createProject(adminUser.id, validated);

    return c.json(
      createSuccessResponse(project, 'Project created successfully'),
      201
    );
  }

  /**
   * PATCH /api/projects/:id
   * Update a project (protected)
   */
  static async updateProject(c: Context) {
    const prisma = getPrismaClient();
    const projectId = c.req.param('id');

    if (!projectId) {
      throw new ValidationError('Project ID is required');
    }

    // Get admin user from database (for development/testing)
    const adminUser = await prisma.user.findFirst({
      where: { role: 'ADMIN' },
    });

    if (!adminUser) {
      throw new UnauthorizedError('No admin user found. Please seed the database.');
    }

    const body = await c.req.json();
    const validated = validateInput(updateProjectSchema, body) as Partial<CreateProjectInput>;

    const project = await ProjectService.updateProject(projectId, adminUser.id, validated);

    return c.json(createSuccessResponse(project, 'Project updated successfully'));
  }

  /**
   * DELETE /api/projects/:id
   * Delete a project (protected)
   */
  static async deleteProject(c: Context) {
    const prisma = getPrismaClient();
    const projectId = c.req.param('id');

    if (!projectId) {
      throw new ValidationError('Project ID is required');
    }

    // Get admin user from database (for development/testing)
    const adminUser = await prisma.user.findFirst({
      where: { role: 'ADMIN' },
    });

    if (!adminUser) {
      throw new UnauthorizedError('No admin user found. Please seed the database.');
    }

    await ProjectService.deleteProject(projectId, adminUser.id);

    return c.json(
      createSuccessResponse(null, 'Project deleted successfully'),
      200
    );
  }
}
