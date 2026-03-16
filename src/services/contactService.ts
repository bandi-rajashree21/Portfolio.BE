/**
 * Contact Service
 * Business logic for contact form operations
 */

import { getPrismaClient } from '../lib/prisma';
import { ContactFormInput } from '../types';

export class ContactService {
  /**
   * Submit a contact message
   */
  static async submitMessage(data: ContactFormInput) {
    const prisma = getPrismaClient();
    const message = await prisma.contactMessage.create({
      data: {
        name: data.name,
        email: data.email,
        subject: data.subject,
        message: data.message,
      },
    });

    return {
      id: message.id,
      message: 'Your message has been received. We will get back to you soon.',
    };
  }

  /**
   * Get all contact messages (admin only)
   */
  static async getMessages(page: number, limit: number) {
    const prisma = getPrismaClient();
    const skip = (page - 1) * limit;

    const [messages, total] = await Promise.all([
      prisma.contactMessage.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.contactMessage.count(),
    ]);

    return {
      messages,
      total,
      pages: Math.ceil(total / limit),
    };
  }

  /**
   * Mark message as read/unread
   */
  static async markAsRead(messageId: string, read: boolean = true) {
    const prisma = getPrismaClient();
    await prisma.contactMessage.update({
      where: { id: messageId },
      data: { read },
    });
  }
}
