/**
 * Contact Routes
 */

import { Hono } from 'hono';
import { ContactController } from '../controllers/contactController';

const contactRoutes = new Hono();

// Public route
contactRoutes.post('/', ContactController.submitMessage);

// Protected routes (admin only)
contactRoutes.get('/messages', ContactController.getMessages);
contactRoutes.patch('/messages/:id/read', ContactController.markAsRead);

export default contactRoutes;
