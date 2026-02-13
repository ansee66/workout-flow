import { User, UserSettings } from '@prisma/client';
import {
  TEST_USER_ID,
  TEST_EMAIL,
  TEST_USERNAME,
  TEST_FIRST_NAME,
  TEST_LAST_NAME,
  FIXED_DATE,
  DEFAULT_THEME,
  DEFAULT_LANGUAGE,
  DEFAULT_NOTIFICATIONS,
} from '@/__tests__/helpers/test-constants';
import { UpdateProfileDto, UpdateSettingsDto } from '../users.types';

/**
 * Mock data factories for users module tests
 */

// ============================================================================
// DTOs
// ============================================================================

export const createUpdateProfileDto = (
  overrides?: Partial<UpdateProfileDto>
): UpdateProfileDto => ({
  firstName: TEST_FIRST_NAME,
  lastName: TEST_LAST_NAME,
  username: 'johndoe',
  avatar: 'https://example.com/avatar.jpg',
  ...overrides,
});

export const createUpdateSettingsDto = (
  overrides?: Partial<UpdateSettingsDto>
): UpdateSettingsDto => ({
  theme: 'dark',
  language: DEFAULT_LANGUAGE,
  defaultPrepTime: 15,
  defaultRestTime: 45,
  soundEnabled: false,
  vibrationEnabled: true,
  voiceEnabled: false,
  autoTransition: true,
  ...overrides,
});

// ============================================================================
// Mock User
// ============================================================================

export const createMockUser = (
  overrides?: Partial<User>
): User => ({
  id: TEST_USER_ID,
  email: TEST_EMAIL,
  username: TEST_USERNAME,
  passwordHash: 'hashed-password',
  firstName: TEST_FIRST_NAME,
  lastName: TEST_LAST_NAME,
  avatar: null,
  createdAt: FIXED_DATE,
  updatedAt: FIXED_DATE,
  ...overrides,
});

export const createMockUserWithoutPassword = (
  overrides?: Partial<Omit<User, 'passwordHash'>>
): Omit<User, 'passwordHash'> => {
  const { passwordHash, ...user } = createMockUser(overrides);
  return user;
};

// ============================================================================
// Mock UserSettings
// ============================================================================

export const createMockSettings = (
  overrides?: Partial<UserSettings>
): UserSettings => ({
  id: 'settings-id-123',
  userId: TEST_USER_ID,
  theme: DEFAULT_THEME,
  language: DEFAULT_LANGUAGE,
  notifications: DEFAULT_NOTIFICATIONS,
  defaultPrepTime: 10,
  defaultRestTime: 30,
  soundEnabled: true,
  vibrationEnabled: true,
  voiceEnabled: false,
  autoTransition: true,
  createdAt: FIXED_DATE,
  updatedAt: FIXED_DATE,
  ...overrides,
});

// ============================================================================
// Mock User with Settings
// ============================================================================

type UserWithSettings = Omit<User, 'passwordHash'> & {
  settings: UserSettings | null;
};

export const createMockUserWithSettings = (
  userOverrides?: Partial<Omit<User, 'passwordHash'>>,
  settingsOverrides?: Partial<UserSettings>
): UserWithSettings => ({
  ...createMockUserWithoutPassword(userOverrides),
  settings: createMockSettings(settingsOverrides),
});
