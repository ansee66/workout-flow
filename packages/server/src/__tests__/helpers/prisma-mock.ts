import { PrismaClient } from '@prisma/client';
import { mockDeep, DeepMockProxy } from 'vitest-mock-extended';

/**
 * Prisma mocking utilities for unit tests
 * Provides type-safe deep mocks of Prisma Client
 */

export type MockPrisma = DeepMockProxy<PrismaClient>;

/**
 * Create a deep mock of Prisma Client
 * Use this in unit tests to mock database operations
 */
export const createMockPrisma = (): MockPrisma => {
  return mockDeep<PrismaClient>();
};
