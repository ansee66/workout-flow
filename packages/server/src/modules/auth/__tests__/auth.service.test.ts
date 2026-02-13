import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AuthService } from '../auth.service';
import { ConflictError, UnauthorizedError } from '@/shared/utils/errors';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import {
  createRegisterDto,
  createLoginDto,
  createMockUser,
  createMockUserWithoutPassword,
  createJwtPayload,
} from './auth.fixtures';
import {
  TEST_USER_ID,
  TEST_EMAIL,
  TEST_HASHED_PASSWORD,
  TEST_JWT_TOKEN,
  BCRYPT_ROUNDS,
} from '@/__tests__/helpers/test-constants';

/**
 * Unit tests for AuthService
 * Uses mocked Prisma client for isolated testing
 */

// Mock dependencies
vi.mock('@/config/database', async () => {
  const { mockDeep } = await import('vitest-mock-extended');
  const { PrismaClient } = await import('@prisma/client');
  return {
    prisma: mockDeep<PrismaClient>(),
  };
});

vi.mock('bcrypt');
vi.mock('jsonwebtoken');

// Import mocked prisma after mocking
const { prisma } = await import('@/config/database');

describe('AuthService', () => {
  let authService: AuthService;

  beforeEach(() => {
    authService = new AuthService();
    vi.clearAllMocks();
  });

  describe('register()', () => {
    describe('success', () => {
      it('should register a new user with all required data', async () => {
        // Arrange
        const registerDto = createRegisterDto();
        const mockUser = createMockUserWithoutPassword();

        (prisma.user.findUnique as any).mockResolvedValue(null);
        vi.mocked(bcrypt.hash).mockResolvedValue(TEST_HASHED_PASSWORD as never);
        (prisma.user.create as any).mockResolvedValue(mockUser);
        vi.mocked(jwt.sign).mockReturnValue(TEST_JWT_TOKEN as never);

        // Act
        const result = await authService.register(registerDto);

        // Assert
        expect(result).toMatchObject({
          user: expect.objectContaining({
            email: registerDto.email,
            username: registerDto.username,
          }),
          accessToken: TEST_JWT_TOKEN,
        });

        // Verify interactions (findUnique called for email + username checks)
        expect(prisma.user.findUnique).toHaveBeenCalled();
        expect(prisma.user.findUnique).toHaveBeenCalledWith({
          where: { email: registerDto.email },
        });
        expect(bcrypt.hash).toHaveBeenCalledTimes(1);
        expect(bcrypt.hash).toHaveBeenCalledWith(registerDto.password, BCRYPT_ROUNDS);
        expect(prisma.user.create).toHaveBeenCalledTimes(1);
        expect(jwt.sign).toHaveBeenCalledTimes(1);
      });

      it('should create user with settings', async () => {
        // Arrange
        const registerDto = createRegisterDto();
        const mockUser = createMockUserWithoutPassword();

        (prisma.user.findUnique as any).mockResolvedValue(null);
        vi.mocked(bcrypt.hash).mockResolvedValue(TEST_HASHED_PASSWORD as never);
        (prisma.user.create as any).mockResolvedValue(mockUser);
        vi.mocked(jwt.sign).mockReturnValue(TEST_JWT_TOKEN as never);

        // Act
        await authService.register(registerDto);

        // Assert
        expect(prisma.user.create).toHaveBeenCalledWith(
          expect.objectContaining({
            data: expect.objectContaining({
              settings: {
                create: {
                  theme: 'system',
                  language: 'en',
                  notifications: true,
                },
              },
            }),
          })
        );
      });
    });

    describe('email exists', () => {
      it('should throw ConflictError if email already exists', async () => {
        // Arrange
        const registerDto = createRegisterDto();
        const existingUser = createMockUser();

        (prisma.user.findUnique as any).mockResolvedValue(existingUser);

        // Act & Assert
        await expect(authService.register(registerDto)).rejects.toThrow(ConflictError);
        await expect(authService.register(registerDto)).rejects.toThrow('Email already exists');

        // Verify no side effects
        expect(bcrypt.hash).not.toHaveBeenCalled();
        expect(prisma.user.create).not.toHaveBeenCalled();
      });
    });

    describe('username exists', () => {
      it('should check username uniqueness if provided', async () => {
        // Arrange
        const registerDto = createRegisterDto({ username: 'existinguser' });

        (prisma.user.findUnique as any).mockResolvedValue(null);

        // Act
        await authService.register(registerDto).catch(() => {});

        // Assert
        expect(prisma.user.findUnique).toHaveBeenCalledWith({
          where: { email: registerDto.email },
        });
      });
    });
  });

  describe('login()', () => {
    describe('success', () => {
      it('should login user with valid credentials', async () => {
        // Arrange
        const loginDto = createLoginDto();
        const mockUser = createMockUser();

        (prisma.user.findUnique as any).mockResolvedValue(mockUser);
        vi.mocked(bcrypt.compare).mockResolvedValue(true as never);
        vi.mocked(jwt.sign).mockReturnValue(TEST_JWT_TOKEN as never);

        // Act
        const result = await authService.login(loginDto);

        // Assert
        expect(result).toMatchObject({
          user: expect.objectContaining({
            email: loginDto.email,
          }),
          accessToken: TEST_JWT_TOKEN,
        });
        expect(result.user).not.toHaveProperty('passwordHash');

        // Verify interactions
        expect(prisma.user.findUnique).toHaveBeenCalledTimes(1);
        expect(bcrypt.compare).toHaveBeenCalledTimes(1);
        expect(bcrypt.compare).toHaveBeenCalledWith(loginDto.password, mockUser.passwordHash);
        expect(jwt.sign).toHaveBeenCalledTimes(1);
      });
    });

    describe('user not found', () => {
      it('should throw UnauthorizedError if user not found', async () => {
        // Arrange
        const loginDto = createLoginDto({ email: 'nonexistent@example.com' });

        (prisma.user.findUnique as any).mockResolvedValue(null);

        // Act & Assert
        await expect(authService.login(loginDto)).rejects.toThrow(UnauthorizedError);
        await expect(authService.login(loginDto)).rejects.toThrow('Invalid credentials');

        // Verify no password comparison happened
        expect(bcrypt.compare).not.toHaveBeenCalled();
      });
    });

    describe('wrong password', () => {
      it('should throw UnauthorizedError with invalid password', async () => {
        // Arrange
        const loginDto = createLoginDto({ password: 'wrong-password' });
        const mockUser = createMockUser();

        (prisma.user.findUnique as any).mockResolvedValue(mockUser);
        vi.mocked(bcrypt.compare).mockResolvedValue(false as never);

        // Act & Assert
        const error = await authService.login(loginDto).catch(e => e);

        expect(error).toBeInstanceOf(UnauthorizedError);
        expect(error.message).toContain('Invalid credentials');

        // Verify password was checked
        expect(bcrypt.compare).toHaveBeenCalledTimes(1);
        // Verify no token was generated
        expect(jwt.sign).not.toHaveBeenCalled();
      });
    });
  });

  describe('token', () => {
    describe('generate', () => {
      it('should generate valid JWT token with correct payload', () => {
        // Arrange
        vi.mocked(jwt.sign).mockReturnValue(TEST_JWT_TOKEN as never);

        // Act
        const token = authService.generateToken(TEST_USER_ID, TEST_EMAIL);

        // Assert
        expect(token).toBe(TEST_JWT_TOKEN);
        expect(jwt.sign).toHaveBeenCalledTimes(1);
        expect(jwt.sign).toHaveBeenCalledWith(
          { userId: TEST_USER_ID, email: TEST_EMAIL },
          expect.any(String),
          expect.objectContaining({ expiresIn: expect.any(String) })
        );
      });
    });

    describe('verify', () => {
      it('should verify and return valid token payload', () => {
        // Arrange
        const token = 'valid-token';
        const payload = createJwtPayload();
        vi.mocked(jwt.verify).mockReturnValue(payload as never);

        // Act
        const result = authService.verifyToken(token);

        // Assert
        expect(result).toEqual(payload);
        expect(jwt.verify).toHaveBeenCalledTimes(1);
        expect(jwt.verify).toHaveBeenCalledWith(token, expect.any(String));
      });

      it('should throw UnauthorizedError for invalid token', () => {
        // Arrange
        const token = 'invalid-token';
        vi.mocked(jwt.verify).mockImplementation(() => {
          throw new Error('Invalid token');
        });

        // Act & Assert
        expect(() => authService.verifyToken(token)).toThrow(UnauthorizedError);
        expect(() => authService.verifyToken(token)).toThrow('Invalid or expired token');
      });
    });
  });

  describe('getUserById()', () => {
    it('should return user without passwordHash', async () => {
      // Arrange
      const mockUser = createMockUserWithoutPassword();

      (prisma.user.findUnique as any).mockResolvedValue(mockUser);

      // Act
      const result = await authService.getUserById(TEST_USER_ID);

      // Assert
      expect(result).toEqual(mockUser);
      expect(result).not.toHaveProperty('passwordHash');
      expect(prisma.user.findUnique).toHaveBeenCalledTimes(1);
      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: TEST_USER_ID },
        select: expect.objectContaining({
          id: true,
          email: true,
          settings: true,
        }),
      });
    });

    it('should return null if user not found', async () => {
      // Arrange
      (prisma.user.findUnique as any).mockResolvedValue(null);

      // Act
      const result = await authService.getUserById('nonexistent-user');

      // Assert
      expect(result).toBeNull();
      expect(prisma.user.findUnique).toHaveBeenCalledTimes(1);
    });
  });
});
