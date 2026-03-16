/**
 * Contact Controller
 * HTTP request handlers for contact endpoints
 */

import { Context } from 'hono';
import { ContactService } from '../services/contactService';
import { validateInput, contactMessageSchema } from '../utils/validators';
import { createSuccessResponse, createPaginatedResponse } from '../utils/helpers';
import { ValidationError } from '../utils/errors';
import { ContactFormInput } from '../types';

export class ContactController {
  /**
   * POST /api/contact
   * Submit a contact message (public endpoint)
   */
  static async submitMessage(c: Context) {
    const body = await c.req.json();
    const validated = validateInput(contactMessageSchema, body) as ContactFormInput;

    const result = await ContactService.submitMessage(validated);

    return c.json(createSuccessResponse(result), 201);
  }

  /**
   * GET /api/contact/messages
   * Get all contact messages (admin only)
   */
  static async getMessages(c: Context) {
    const page = Number(c.req.query('page')) || 1;
    const limit = Number(c.req.query('limit')) || 10;

    if (page < 1 || limit < 1) {
      throw new ValidationError('Invalid pagination parameters');
    }

    const result = await ContactService.getMessages(page, limit);

    return c.json(
      createPaginatedResponse(result.messages, page, limit, result.total)
    );
  }

  /**
   * PATCH /api/contact/messages/:id/read
   * Mark message as read/unread (admin only)
   */
  static async markAsRead(c: Context) {
    const messageId = c.req.param('id');
    const body = await c.req.json().catch(() => ({}));
    const { read = true } = body;

    if (!messageId) {
      throw new ValidationError('Message ID is required');
    }

    await ContactService.markAsRead(messageId, read);

    return c.json(createSuccessResponse(null, `Message marked as ${read ? 'read' : 'unread'}`));
  }
}
