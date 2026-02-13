import { PrismaClient } from '@prisma/client';

let _prisma: PrismaClient | null = null;

// Get or create Prisma Client instance
// In test environment, uses the global prisma instance set by test setup
function getPrismaClient(): PrismaClient {
  // In test environment, always use the global instance if available
  if (process.env.NODE_ENV === 'test' && (global as any).prisma) {
    return (global as any).prisma as PrismaClient;
  }

  // For non-test environments, create a singleton instance
  if (!_prisma) {
    _prisma = new PrismaClient({
      log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
    });

    // Handle cleanup on shutdown
    process.on('beforeExit', async () => {
      await _prisma?.$disconnect();
    });
  }

  return _prisma;
}

// Export prisma as a getter that calls getPrismaClient
export const prisma = new Proxy({} as PrismaClient, {
  get: (target, prop) => {
    const client = getPrismaClient();
    return (client as any)[prop];
  },
});

