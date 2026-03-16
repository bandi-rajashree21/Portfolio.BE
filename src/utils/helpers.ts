/**
 * Utility Helper Functions
 */

export const createSuccessResponse = <T>(
  data: T,
  message?: string
) => {
  return {
    success: true,
    data,
    ...(message && { message }),
  };
};

export const createPaginatedResponse = <T>(
  items: T[],
  page: number,
  limit: number,
  total: number
) => {
  const pages = Math.ceil(total / limit);
  return {
    success: true,
    data: {
      items,
      pagination: {
        page,
        limit,
        total,
        pages,
      },
    },
  };
};

export const slugify = (text: string): string => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-'); // Replace multiple hyphens with single hyphen
};

export const calculateReadTime = (content: string): number => {
  const wordsPerMinute = 200;
  const wordCount = content.split(/\s+/).length;
  return Math.ceil(wordCount / wordsPerMinute);
};
