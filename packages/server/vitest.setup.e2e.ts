import { beforeAll, afterAll, beforeEach } from 'vitest';
import { PostgreSqlContainer, StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { PrismaClient } from '@prisma/client';
import { execSync } from 'child_process';
import { TEST_TIMEOUT_CONTAINER_STARTUP, TEST_TIMEOUT_CLEANUP } from './src/__tests__/helpers/test-constants';

/**
 * Setup file for E2E tests with Testcontainers
 * Starts a real PostgreSQL container for realistic database testing
 */

let postgresContainer: StartedPostgreSqlContainer;
let prisma: PrismaClient;

// Start PostgreSQL container before all E2E tests
beforeAll(async () => {
  console.log('🐳 Starting PostgreSQL container...');

  postgresContainer = await new PostgreSqlContainer('postgres:16-alpine')
    .withDatabase('workout_flow_test')
    .withUsername('test')
    .withPassword('test')
    .withExposedPorts(5432)
    .start();

  const databaseUrl = postgresContainer.getConnectionUri();
  console.log('✅ PostgreSQL container started');

  // Set environment variables from centralized config
  const { setupTestEnv } = await import('./src/__tests__/helpers/test-env');
  setupTestEnv({
    DATABASE_URL: databaseUrl, // Override with container URL
  });

  // Run Prisma migrations
  console.log('🔧 Running migrations...');
  execSync('npx prisma migrate deploy', {
    env: { ...process.env, DATABASE_URL: databaseUrl },
    stdio: 'inherit',
  });
  console.log('✅ Migrations completed');

  // Initialize Prisma Client
  prisma = new PrismaClient({
    datasources: {
      db: {
        url: databaseUrl,
      },
    },
  });

  // Make prisma available globally for tests
  (global as any).prisma = prisma;
}, TEST_TIMEOUT_CONTAINER_STARTUP);

// Clean database before each test to ensure test isolation
beforeEach(async () => {
  // Truncate all tables in reverse order of dependencies
  await prisma.$transaction([
    prisma.workoutHistory.deleteMany(),
    prisma.workoutExercise.deleteMany(),
    prisma.workout.deleteMany(),
    prisma.exercise.deleteMany(),
    prisma.userSettings.deleteMany(),
    prisma.user.deleteMany(),
  ]);
});

// Stop container and cleanup after all tests
afterAll(async () => {
  console.log('🧹 Cleaning up...');
  await prisma.$disconnect();
  await postgresContainer.stop();
  console.log('✅ Cleanup completed');
}, TEST_TIMEOUT_CLEANUP);
