## Testing Infrastructure

### Overview

The backend uses a comprehensive testing setup with three layers:
- **Unit tests**: Isolated business logic with mocked dependencies (fast)
- **Integration tests**: HTTP layer testing with Supertest and mocked services
- **E2E tests**: Full stack testing with real PostgreSQL via Testcontainers (realistic)

**Technologies:**
- Vitest - Modern, fast test framework with TypeScript support
- Supertest - HTTP assertions for Express routes
- Testcontainers - Isolated PostgreSQL container for E2E tests
- vitest-mock-extended - Advanced Prisma mocking

### Test Organization

**Colocated tests** - test files live next to source code:
```
modules/auth/
├── auth.controller.ts
├── auth.service.ts
└── __tests__/
    ├── auth.fixtures.ts              # Mock data factories
    ├── auth.service.test.ts          # Unit tests
    ├── auth.controller.test.ts       # Integration tests
    └── auth.controller.e2e.test.ts   # E2E tests
```

**Shared test utilities:**
```
src/__tests__/helpers/
├── test-constants.ts    # Shared constants (TEST_EMAIL, TEST_PASSWORD, etc.)
├── test-utils.ts        # Assertion helpers (expectSuccessResponse, expectValidJwtToken)
└── test-data.ts         # E2E database factories (createTestUser, createTestWorkout)
```

### Test Configurations

**Unit/Integration tests** (`vitest.config.ts`):
- Environment: node
- Includes: `src/**/*.test.ts`
- Excludes: `*.e2e.test.ts`
- Setup: Mocked Prisma client from `vitest.setup.ts`

**E2E tests** (`vitest.config.e2e.ts`):
- Environment: node
- Includes: `src/**/*.e2e.test.ts`
- Setup: PostgreSQL container via `vitest.setup.e2e.ts`
- Single-threaded execution for test isolation
- Database cleanup in `beforeEach` hook

### Writing Tests

**Unit Test Example:**
```typescript
import { vi } from 'vitest';
import { authService } from '../auth.service';
import { createRegisterDto, TEST_HASHED_PASSWORD } from './auth.fixtures';
import { prisma } from '@/config/database';
import bcrypt from 'bcrypt';

describe('AuthService', () => {
  describe('register()', () => {
    it('should register a new user', async () => {
      // Arrange
      const registerDto = createRegisterDto();
      (prisma.user.findUnique as any).mockResolvedValue(null);
      vi.mocked(bcrypt.hash).mockResolvedValue(TEST_HASHED_PASSWORD as never);

      // Act
      const result = await authService.register(registerDto);

      // Assert
      expect(result.user.email).toBe(registerDto.email);
      expect(prisma.user.create).toHaveBeenCalledTimes(1);
    });
  });
});
```

**E2E Test Example:**
```typescript
import request from 'supertest';
import app from '@/app';
import { createRegisterDto } from './auth.fixtures';
import { expectSuccessResponse, expectValidJwtToken } from '@/__tests__/helpers/test-utils';

describe('POST /api/auth/register', () => {
  it('should register a new user', async () => {
    // Arrange
    const registerData = createRegisterDto({
      email: `test-${randomUUID()}@example.com`,
    });

    // Act
    const response = await request(app)
      .post('/api/auth/register')
      .send(registerData);

    // Assert
    expectSuccessResponse(response, 201);
    expectValidJwtToken(response.body.data.accessToken, {
      userId: response.body.data.user.id,
      email: registerData.email,
    });
  });
});
```

### Key Patterns

**AAA Pattern** (Arrange-Act-Assert):
All tests follow this structure for clarity and consistency.

**Fixtures over hardcoded values:**
Use `test-constants.ts` and `*.fixtures.ts` for reusable test data.

**Lazy Prisma resolution:**
The `database.ts` uses a Proxy to lazily resolve Prisma client, ensuring E2E tests use the global test instance connected to the Testcontainers database.

**Database isolation:**
E2E tests clean all tables in `beforeEach` hook to ensure test independence.

**Unique identifiers:**
Use `crypto.randomUUID()` for unique emails/usernames in E2E tests to avoid conflicts.

### Test Utilities

**Assertion Helpers** (`test-utils.ts`):
- `expectSuccessResponse(response, statusCode)` - Validates successful API response
- `expectErrorResponse(response, statusCode, message?)` - Validates error response
- `expectValidJwtToken(token, payload)` - Decodes and validates JWT tokens

**Data Factories** (`test-data.ts`):
- `createTestUser(overrides)` - Creates user in database with settings
- `createTestExercise(userId, overrides)` - Creates exercise
- `createTestWorkout(userId, overrides)` - Creates workout

**Mock Factories** (`*.fixtures.ts`):
- `createRegisterDto(overrides)` - Mock registration data
- `createMockUser(overrides)` - Mock user object
- `createMockAuthResponse(overrides)` - Mock auth response

### Testcontainers Setup

**How it works:**
1. `beforeAll` hook starts PostgreSQL container (postgres:16-alpine)
2. Runs `prisma migrate deploy` to apply all migrations
3. Initializes Prisma client connected to test container
4. Sets `(global as any).prisma` for tests to use
5. `beforeEach` hook truncates all tables for test isolation
6. `afterAll` hook stops container and disconnects

### Best Practices

1. **Test naming**: Use descriptive names that explain the scenario
    - Good: `should return 401 when password is invalid`
    - Bad: `test login error`

2. **Test isolation**: Each test should be independent and not rely on others

3. **Mock selectively**:
    - Unit tests: Mock external dependencies (Prisma, bcrypt)
    - Integration tests: Mock services, use real Express routing
    - E2E tests: No mocks, real database

4. **Use fixtures**: Centralize test data in fixtures and constants files

5. **Verify side effects**: Check that functions were called with correct arguments
   ```typescript
   expect(prisma.user.create).toHaveBeenCalledWith(
     expect.objectContaining({ data: expect.any(Object) })
   );
   ```

6. **Database cleanup**: E2E tests automatically clean database in `beforeEach`

7. **Unique data**: Use `randomUUID()` for unique identifiers in E2E tests
