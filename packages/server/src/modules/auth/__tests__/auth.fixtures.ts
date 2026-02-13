import { RegisterDto, LoginDto, JwtPayload } from '../auth.types';
import { User } from '@prisma/client';
import {
  TEST_USER_ID,
  TEST_EMAIL,
  TEST_USERNAME,
  TEST_FIRST_NAME,
  TEST_LAST_NAME,
  TEST_PASSWORD,
  TEST_HASHED_PASSWORD,
  TEST_JWT_TOKEN,
  FIXED_DATE,
} from '@/__tests__/helpers/test-constants';

/**
 * Test fixtures for auth module
 * Reusable mock data for testing
 */

// DTO Factories
export const createRegisterDto = (overrides: Partial<RegisterDto> = {}): RegisterDto => ({
  email: TEST_EMAIL,
  username: TEST_USERNAME,
  password: TEST_PASSWORD,
  firstName: TEST_FIRST_NAME,
  lastName: TEST_LAST_NAME,
  ...overrides,
});

export const createLoginDto = (overrides: Partial<LoginDto> = {}): LoginDto => ({
  email: TEST_EMAIL,
  password: TEST_PASSWORD,
  ...overrides,
});

export const createJwtPayload = (overrides: Partial<JwtPayload> = {}): JwtPayload => ({
  userId: TEST_USER_ID,
  email: TEST_EMAIL,
  ...overrides,
});

// User Factories
export const createMockUser = (overrides: Partial<User> = {}): User => ({
  id: TEST_USER_ID,
  email: TEST_EMAIL,
  username: TEST_USERNAME,
  passwordHash: TEST_HASHED_PASSWORD,
  firstName: TEST_FIRST_NAME,
  lastName: TEST_LAST_NAME,
  avatar: null,
  createdAt: FIXED_DATE,
  updatedAt: FIXED_DATE,
  ...overrides,
});

export const createMockUserWithoutPassword = (
  overrides: Partial<Omit<User, 'passwordHash'>> = {}
): Omit<User, 'passwordHash'> => {
  const { passwordHash, ...userWithoutPassword } = createMockUser(overrides);
  return userWithoutPassword;
};

// Auth Response Mock
export const createMockAuthResponse = (overrides: {
  user?: Partial<Omit<User, 'passwordHash'>>;
  accessToken?: string;
} = {}) => ({
  user: createMockUserWithoutPassword(overrides.user),
  accessToken: overrides.accessToken ?? TEST_JWT_TOKEN,
});
