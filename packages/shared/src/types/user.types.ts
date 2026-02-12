/**
 * User entity
 */
export interface User {
  id: string;
  email: string;
  name: string;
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
  createdAt: Date;
  updatedAt: Date;
}

/**
 * User registration data
 */
export interface RegisterUserDto {
  email: string;
  password: string;
  name: string;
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
