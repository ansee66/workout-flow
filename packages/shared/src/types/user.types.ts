/**
 * User entity
 */
export interface User {
  id: string;
  email: string;
  username: string | null;
  firstName: string | null;
  lastName: string | null;
  avatar: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * User without sensitive information
 */
export type PublicUser = Omit<User, 'email'>;

/**
 * User settings
 */
export interface UserSettings {
  id: string;
  userId: string;
  theme: 'light' | 'dark' | 'system';
  language: string;
  notifications: boolean;
  defaultPrepTime: number;
  defaultRestTime: number;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  voiceEnabled: boolean;
  autoTransition: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * User registration data
 */
export interface RegisterUserDto {
  email: string;
  password: string;
  username?: string;
  firstName?: string;
  lastName?: string;
}

/**
 * User login data
 */
export interface LoginUserDto {
  email: string;
  password: string;
}

/**
 * Authentication response
 */
export interface AuthResponse {
  user: User;
  token: string;
}
