import type { PrismaClient as PrismaClientType } from '@prisma/client';
import { PrismaClient } from '@prisma/client/edge';
import { withAccelerate } from '@prisma/extension-accelerate';
import { getRuntimeBindings } from './runtimeEnv';

/**
 * Prisma Client Initialization
 * Cloudflare Workers compatible via Prisma edge client + Accelerate
 */

type ExtendedPrismaClient = PrismaClientType;

const globalForPrisma = globalThis as unknown as { prisma?: ExtendedPrismaClient };

const getNodeEnv = () => {
  const runtime = getRuntimeBindings();
  if (runtime.NODE_ENV) {
    return runtime.NODE_ENV;
  }

  if (typeof process !== 'undefined' && process.env?.NODE_ENV) {
    return process.env.NODE_ENV;
  }

  return 'production';
};

const getDatasourceUrl = () => {
  const runtime = getRuntimeBindings();
  if (runtime.DATABASE_URL) {
    return runtime.DATABASE_URL;
  }

  if (typeof process !== 'undefined' && process.env?.DATABASE_URL) {
    return process.env.DATABASE_URL;
  }

  throw new Error('DATABASE_URL is not available');
};

const createPrismaClient = (): ExtendedPrismaClient => {
  return new PrismaClient({
    datasourceUrl: getDatasourceUrl(),
    log: getNodeEnv() === 'development' ? ['error', 'warn'] : ['error'],
  }).$extends(withAccelerate()) as unknown as ExtendedPrismaClient;
};

export const getPrismaClient = (): ExtendedPrismaClient => {
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = createPrismaClient();
  }

  return globalForPrisma.prisma;
};

export default getPrismaClient;
