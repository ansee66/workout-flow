# CLAUDE.md

## Project Overview

Workout Flow is a monorepo application for interval training with a timer. It's built with TypeScript and uses npm workspaces to manage three packages: client (React frontend), server (Express backend), and shared (common TypeScript types).

**Tech Stack:**
- Frontend: React 19, Vite, React Router v7, Zustand, TanStack Query, Tailwind CSS, React Hook Form + Zod
- Backend: Express, Prisma, PostgreSQL, JWT authentication, bcrypt
- Infrastructure: Docker + Docker Compose
- Tests: Vitest, Supertest, Testcontainers

## Development Commands

```bash
# Development
npm install                     # Install all workspace dependencies
npm run dev                     # Run client + server concurrently
npm run dev:client              # Run client only
npm run dev:server              # Run server only

# Build
npm run build                   # Build all workspaces

# Docker
npm run docker:dev              # Start dev environment
npm run docker:dev:build        # Start dev with rebuild
npm run docker:down             # Stop containers
npm run docker:down:volumes     # Stop containers and remove volumes

# Database
npm run prisma:studio           # Open Prisma Studio
npm run prisma:migrate          # Create new migration
```

### Server Commands (packages/server)

```bash
npm run dev                     # Start dev server (tsx watch)
npm run build                   # Build TypeScript
npm run start                   # Run production server
npm run prisma:generate         # Generate Prisma Client
npm run prisma:migrate:dev      # Create and apply migration
npm run prisma:migrate:deploy   # Apply migrations (production)
npm run prisma:studio           # Open Prisma Studio
npm run prisma:seed             # Seed database with test data
```

### Client Commands (packages/client)

```bash
npm run dev                     # Start Vite dev server
npm run build                   # Build for production
npm run preview                 # Preview production build
npm run lint                    # Run ESLint
```

### Adding Dependencies

```bash
npm install <package> --workspace=client
npm install <package> --workspace=server
npm install <package> --workspace=shared
```

### Testing Commands

```bash
npm test --workspace=server                # Run all tests
npm run test:unit --workspace=server       # Run unit/integration tests only
npm run test:e2e --workspace=server        # Run E2E tests only (starts PostgreSQL container)
npm run test:watch --workspace=server      # Watch mode for development
npm run test:coverage --workspace=server   # Coverage report
```

## Architecture

### Monorepo Structure

The project uses npm workspaces with three packages:

- **packages/client**: React frontend with Vite
- **packages/server**: Express backend with Prisma
- **packages/shared**: Shared TypeScript types used by both client and server

### Backend Architecture

**Entry Point Flow:**
1. `server.ts` - Starts Express server, sets up graceful shutdown
2. `app.ts` - Configures Express app with middleware and routes
3. Routes are organized by feature modules in `modules/`

**Module Structure:**
Each backend module follows this pattern:
```
modules/[module-name]/
├── [module].controller.ts   # Request handlers
├── [module].service.ts      # Business logic
├── [module].routes.ts       # Route definitions
└── [module].types.ts        # Zod schemas and types
```

**Current Modules:**
- `health`: Health check endpoint
- `auth`: Registration and login with JWT

**Key Patterns:**
- All responses use standardized format via `shared/utils/response.ts` (`sendSuccess`, `sendError`)
- Custom `AppError` class for consistent error handling
- Centralized error handling middleware
- Request logging middleware
- Prisma Client is initialized in `config/database.ts` and imported as `prisma`
- Environment variables managed via `config/env.ts` with Zod validation

### Frontend Architecture

**Entry Point Flow:**
1. `main.tsx` - React entry point
2. `app/App.tsx` - Sets up QueryClientProvider with TanStack Query
3. `app/Router.tsx` - BrowserRouter with route definitions
4. `pages/` - Route components

**State Management:**
- Global state: Zustand (not yet implemented)
- Server state: TanStack Query (configured in App.tsx)
- Form state: React Hook Form

**API Layer:**
- Axios for HTTP requests
- API URL configured via `VITE_API_URL` environment variable

### Database

**Prisma Schema:**
Located at `packages/server/prisma/schema.prisma`

Current models:
- `User`: id (UUID), email (unique), password (hashed), name, timestamps
- `UserSettings`: user preferences (theme, language, notifications) with 1:1 relation to User

**Migrations:**
- Create migration: `npm run prisma:migrate --workspace=server`
- Apply migrations: `npm run prisma:migrate:dev --workspace=server`
- After schema changes: `npm run prisma:generate --workspace=server`

**Test Data:**
- Seed database: `npm run prisma:seed --workspace=server`
- Test user: `demo@example.com` / `demo123`

### Shared Types

The `packages/shared` package exports TypeScript types used across client and server:
- `types/api.types.ts` - API response structures
- `types/user.types.ts` - User-related types

Import from shared package in both client and server code.

## Development Notes

### Authentication Flow
1. User registers via `/api/auth/register` with email, password, name
2. Password is hashed with bcrypt (10 rounds)
3. JWT token is generated and returned with user data
4. Login via `/api/auth/login` validates credentials and returns JWT
5. User settings are automatically created on registration

### Response Format
All API responses follow this structure:
```typescript
// Success
{ success: true, data: T, message?: string }

// Error
{ success: false, error: string }
```

### Docker Setup
- Development: `docker-compose.dev.yml` - hot reload enabled
- Production: `docker-compose.yml` - optimized builds with Nginx for frontend
- Services: client, server, PostgreSQL
- Ports: Frontend (5173/80), Backend (4000), PostgreSQL (5432)

### Windows Hot Reload
If hot reload doesn't work on Windows, enable polling in `vite.config.ts`:
```typescript
server: {
  watch: {
    usePolling: true
  }
}
```
