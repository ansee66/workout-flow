import { User, Exercise, Workout } from '@prisma/client';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '@/config/env';
import {
  TEST_PASSWORD,
  TEST_FIRST_NAME,
  TEST_LAST_NAME,
  DEFAULT_THEME,
  DEFAULT_LANGUAGE,
  DEFAULT_NOTIFICATIONS,
  TEST_EXERCISE_NAME,
  TEST_EXERCISE_DESCRIPTION,
  TEST_EXERCISE_DURATION,
  TEST_EXERCISE_REST_AFTER,
  TEST_EXERCISE_PREP_TIME,
  TEST_WORKOUT_NAME,
  TEST_WORKOUT_DESCRIPTION,
  TEST_WORKOUT_ROUNDS,
  TEST_WORKOUT_REST_BETWEEN_ROUNDS,
  TEST_WORKOUT_PREP_TIME,
  BCRYPT_ROUNDS,
} from './test-constants';

/**
 * Test data factories for creating database entities
 * Use these in E2E tests to set up test data
 */

/**
 * Create a test user in the database with JWT token
 * @param overrides - Custom field values
 * @returns User without passwordHash and accessToken
 */
export const createTestUser = async (
  overrides: Partial<Omit<User, 'id' | 'createdAt' | 'updatedAt'>> = {}
): Promise<{ user: Omit<User, 'passwordHash'>; accessToken: string }> => {
  const prisma = (global as any).prisma;

  const defaultUser = {
    email: `test-${Date.now()}@example.com`,
    username: `testuser-${Date.now()}`,
    passwordHash: await bcrypt.hash(TEST_PASSWORD, BCRYPT_ROUNDS),
    firstName: TEST_FIRST_NAME,
    lastName: TEST_LAST_NAME,
  };

  const user = await prisma.user.create({
    data: {
      ...defaultUser,
      ...overrides,
      settings: {
        create: {
          theme: DEFAULT_THEME,
          language: DEFAULT_LANGUAGE,
          notifications: DEFAULT_NOTIFICATIONS,
        },
      },
    },
    select: {
      id: true,
      email: true,
      username: true,
      firstName: true,
      lastName: true,
      avatar: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  // Generate JWT token for E2E tests
  const accessToken = jwt.sign(
    { userId: user.id, email: user.email },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN } as jwt.SignOptions
  );

  return { user, accessToken };
};

/**
 * Create a test exercise in the database
 * @param userId - Owner user ID
 * @param overrides - Custom field values
 * @returns Created exercise
 */
export const createTestExercise = async (
  userId: string,
  overrides: Partial<Omit<Exercise, 'id' | 'createdAt' | 'updatedAt' | 'userId'>> = {}
): Promise<Exercise> => {
  const prisma = (global as any).prisma;

  return prisma.exercise.create({
    data: {
      name: TEST_EXERCISE_NAME,
      description: TEST_EXERCISE_DESCRIPTION,
      durationType: 'time',
      duration: TEST_EXERCISE_DURATION,
      restAfter: TEST_EXERCISE_REST_AFTER,
      prepTime: TEST_EXERCISE_PREP_TIME,
      userId,
      ...overrides,
    },
  });
};

/**
 * Create a test workout in the database
 * @param userId - Owner user ID
 * @param overrides - Custom field values
 * @returns Created workout
 */
export const createTestWorkout = async (
  userId: string,
  overrides: Partial<Omit<Workout, 'id' | 'createdAt' | 'updatedAt' | 'userId'>> = {}
): Promise<Workout> => {
  const prisma = (global as any).prisma;

  return prisma.workout.create({
    data: {
      name: TEST_WORKOUT_NAME,
      description: TEST_WORKOUT_DESCRIPTION,
      rounds: TEST_WORKOUT_ROUNDS,
      restBetweenRounds: TEST_WORKOUT_REST_BETWEEN_ROUNDS,
      prepTime: TEST_WORKOUT_PREP_TIME,
      userId,
      ...overrides,
    },
  });
};

/**
 * Create a complete test setup: user with exercises and workout
 * @returns Object with user, accessToken, exercises, and workout
 */
export const createCompleteTestSetup = async () => {
  const { user, accessToken } = await createTestUser();
  const exercise1 = await createTestExercise(user.id, {
    name: 'Push-ups',
    duration: 45,
  });
  const exercise2 = await createTestExercise(user.id, {
    name: 'Squats',
    duration: 60,
  });
  const workout = await createTestWorkout(user.id, {
    name: 'Full Body Workout',
  });

  return { user, accessToken, exercises: [exercise1, exercise2], workout };
};
