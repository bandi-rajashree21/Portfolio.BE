import { ValidationError } from './errors';

/**
 * Input Validation Schemas
 * Simple object-based validation (can be replaced with Zod for more robust validation)
 */

interface ValidationSchema {
  [key: string]: {
    required?: boolean;
    type?: string;
    minLength?: number;
    maxLength?: number;
    pattern?: RegExp;
    validate?: (value: any) => boolean | string;
  };
}

export const createBlogPostSchema: ValidationSchema = {
  title: {
    required: true,
    type: 'string',
    minLength: 5,
    maxLength: 200,
  },
  slug: {
    required: true,
    type: 'string',
    pattern: /^[a-z0-9-]+$/,
  },
  excerpt: {
    required: true,
    type: 'string',
    minLength: 10,
    maxLength: 500,
  },
  content: {
    required: true,
    type: 'string',
    minLength: 50,
  },
  tags: {
    required: true,
    type: 'array',
  },
  published: {
    type: 'boolean',
  },
};

export const updateBlogPostSchema: ValidationSchema = {
  ...createBlogPostSchema,
};

export const createProjectSchema: ValidationSchema = {
  title: {
    required: true,
    type: 'string',
    minLength: 3,
    maxLength: 100,
  },
  slug: {
    required: true,
    type: 'string',
    pattern: /^[a-z0-9-]+$/,
  },
  description: {
    required: true,
    type: 'string',
    minLength: 20,
    maxLength: 1000,
  },
  category: {
    required: true,
    type: 'string',
  },
  technologies: {
    type: 'array',
  },
  featured: {
    type: 'boolean',
  },
  githubUrl: {
    type: 'string',
  },
  demoUrl: {
    type: 'string',
  },
  liveUrl: {
    type: 'string',
  },
};

export const updateProjectSchema: ValidationSchema = {
  ...createProjectSchema,
};

export const contactMessageSchema: ValidationSchema = {
  name: {
    required: true,
    type: 'string',
    minLength: 2,
    maxLength: 100,
  },
  email: {
    required: true,
    type: 'string',
    validate: (value) => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(value) || 'Invalid email address';
    },
  },
  subject: {
    required: true,
    type: 'string',
    minLength: 5,
    maxLength: 200,
  },
  message: {
    required: true,
    type: 'string',
    minLength: 10,
    maxLength: 5000,
  },
};

/**
 * Validation helper function
 * Validates data against a schema
 */
export const validateInput = <T>(schema: ValidationSchema, data: unknown): T => {
  if (!data || typeof data !== 'object') {
    throw new ValidationError('Invalid request body');
  }

  const errors: Array<{ field: string; message: string }> = [];
  const result: any = {};

  for (const [key, rules] of Object.entries(schema)) {
    const value = (data as any)[key];

    // Check required
    if (rules.required && (value === undefined || value === null || value === '')) {
      errors.push({
        field: key,
        message: `${key} is required`,
      });
      continue;
    }

    if (value === undefined || value === null) {
      continue;
    }

    // Check type
    if (rules.type && rules.type === 'array' && !Array.isArray(value)) {
      errors.push({
        field: key,
        message: `${key} must be an array`,
      });
      continue;
    }

    if (rules.type && rules.type === 'boolean' && typeof value !== 'boolean') {
      errors.push({
        field: key,
        message: `${key} must be a boolean`,
      });
      continue;
    }

    if (rules.type && rules.type === 'string' && typeof value !== 'string') {
      errors.push({
        field: key,
        message: `${key} must be a string`,
      });
      continue;
    }

    // Check length
    if (typeof value === 'string') {
      if (rules.minLength && value.length < rules.minLength) {
        errors.push({
          field: key,
          message: `${key} must be at least ${rules.minLength} characters`,
        });
        continue;
      }

      if (rules.maxLength && value.length > rules.maxLength) {
        errors.push({
          field: key,
          message: `${key} must be at most ${rules.maxLength} characters`,
        });
        continue;
      }

      // Check pattern
      if (rules.pattern && !rules.pattern.test(value)) {
        errors.push({
          field: key,
          message: `${key} has invalid format`,
        });
        continue;
      }
    }

    // Custom validation
    if (rules.validate) {
      const validation = rules.validate(value);
      if (validation !== true) {
        errors.push({
          field: key,
          message: typeof validation === 'string' ? validation : `Invalid ${key}`,
        });
        continue;
      }
    }

    result[key] = value;
  }

  if (errors.length > 0) {
    throw new ValidationError('Validation failed', errors);
  }

  return result as T;
};
