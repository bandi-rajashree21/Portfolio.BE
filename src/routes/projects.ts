/**
 * Project Routes
 */

import { Hono } from 'hono';
import { ProjectController } from '../controllers/projectController';
import { authMiddleware } from '../middleware/auth';

const projectRoutes = new Hono();

// Public routes
projectRoutes.get('/', ProjectController.getProjects);
projectRoutes.get('/:slug', ProjectController.getProjectBySlug);

// Protected routes (require authentication)
projectRoutes.post('/', authMiddleware, ProjectController.createProject);
projectRoutes.patch('/:id', authMiddleware, ProjectController.updateProject);
projectRoutes.delete('/:id', authMiddleware, ProjectController.deleteProject);

export default projectRoutes;
