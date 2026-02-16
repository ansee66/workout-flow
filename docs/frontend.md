# Frontend Architecture Guide

## Overview

**Feature-Oriented Modular Architecture** balances simplicity for rapid MVP development with scalability for future growth.

## Tech Stack

- **React 19** - UI library
- **React Router v7** - Routing
- **Zustand** - Client state management
- **TanStack Query (React Query)** - Server state management
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **React Hook Form + Zod** - Form handling and validation

## Core Principles

### 1. State Management Strategy

| State Type       | Responsibility                     | Tool                |
|------------------|------------------------------------|---------------------|
| Server State     | API data, remote resources         | TanStack Query      |
| Client State     | Timer, active session logic        | Zustand             |
| UI / Local State | Component-local behavior           | useState            |
| Forms            | Form state & validation            | RHF + Zod           |

### 2. Separation of Concerns

- **Entities** = Data models and their representation (nouns: what?)
- **Features** = User actions and workflows (verbs: what does?)
- **Pages** = Composition layer (no business logic)
- **Shared** = Reusable utilities and UI components
- **App** = Application initialization and configuration

### 3. Import Rules (Dependency Flow)

```
pages/    → features/, entities/, shared/, layouts/
features/ → entities/, shared/
entities/ → shared/
layouts/  → shared/
shared/   → nothing (no internal dependencies)
```

## Directory Structure

```
src/
│
├── app/                         # Application initialization
│   ├── providers/
│   │   ├── QueryProvider.tsx    # TanStack Query setup
│   │   └── ThemeProvider.tsx    # Theme context
│   ├── router/
│   │   ├── routes.tsx           # Route definitions
│   │   └── Router.tsx           # Router component
│   ├── store/
│   │   └── globalStore.ts       # Global Zustand store (theme, locale, etc.)
│   └── index.tsx                # App composition
│
├── entities/                    # Business entities
│   ├── user/
│   ├── exercise/
│   ├── workout/
│   │   ├── api/
│   │   │   ├── queries.ts       # TanStack Query hooks (useWorkouts, useWorkout)
│   │   │   └── mutations.ts     # Mutations (useCreateWorkout, useUpdateWorkout)
│   │   ├── model/
│   │   │   ├── types.ts         # TypeScript types
│   │   │   └── schemas.ts       # Zod schemas (if needed outside forms)
│   │   └── ui/
│   │       ├── WorkoutCard.tsx  # Display component
│   │       └── WorkoutList.tsx  # List component
│   ├── session/
│   └── history/
│
├── features/                    # User actions/workflows
│   ├── auth/
│   │   ├── ui/
│   │   │   ├── LoginForm.tsx
│   │   │   └── SignupForm.tsx
│   │   ├── model/
│   │   │   ├── schema.ts
│   │   │   └── authStore.ts     # Zustand auth state
│   │   └── index.ts
│   ├── create-workout/
│   │   ├── ui/
│   │   │   ├── CreateWorkoutForm.tsx
│   │   │   └── IntervalBuilder.tsx
│   │   ├── model/
│   │   │   ├── schema.ts
│   │   │   └── useCreateWorkout.ts
│   │   └── index.ts             # Public API
│   ├── edit-workout/
│   ├── start-session/
│   └── pause-session/
│
├── shared/
│   ├── ui/                      # UI Kit
│   │   ├── Button/
│   │   │   ├── Button.tsx
│   │   │   └── index.ts
│   │   ├── Input/
│   │   ├── Card/
│   │   ├── Modal/
│   │   └── Timer/
│   │
│   ├── hooks/
│   │   ├── useLocalStorage.ts
│   │   └── useMediaQuery.ts
│   │
│   ├── lib/                     # Utilities and helpers
│   │   ├── api/
│   │   │   └── client.ts        # Axios instance configuration
│   │   ├── utils/
│   │   └── constants.ts
│   │
│   └── types/
│       └── common.ts            # Shared TypeScript types
│
└── pages/
    ├── WorkoutsPage/
    ├── SessionPage/
    ├── HistoryPage/
    └── SettingsPage/
```

## Layer Responsibilities

### 1. `app/` - Application Configuration

Initialize and configure the application.

**Contains:**
- Global providers
- Router configuration
- Global Zustand store (only for cross-cutting concerns: theme, locale)
- QueryClient setup
- Root layout

### 2. `entities/` - Business Entities

Represents domain models and API interactions.

**Structure per entity:**
- `api/` - TanStack Query hooks for server state
- `model/` - TypeScript types, Zod schemas
- `ui/` - Presentational components for displaying the entity

**Rules:**
- Only READ operations and display
- No business logic or user actions
- Can be used across multiple features

### 3. `features/` - User Actions

Implement specific user workflows and interactions.

**Structure per feature:**
- `ui/` - Components specific to this action
- `model/` - Business logic, validation schemas, Zustand stores
- `index.ts` - Public API

**Rules:**
- One feature = one user action
- Features are independent (no cross-imports)
- Can use entities and shared code
- Contains forms, mutations, client state

### 4. `shared/` - Reusable Code

Generic utilities, hooks, and UI components.

**Rules:**
- No business logic
- No feature-specific code
- Truly reusable across the entire app

### 5. `pages/` - Route Pages

Compose features and entities into complete pages.

**Rules:**
- No business logic
- Only composition of features/entities
- One page = one route

## State Management Patterns

### Server State (TanStack Query)

**Use for:**
- API data fetching
- Caching server responses
- Background refetching
- Optimistic updates

**Location:** `entities/*/api/`

### Client State (Zustand)

**Use for:**
- Feature-scoped UI state (modals, dropdowns)
- Runtime logic (timers, counters, session state)
- User preferences (theme, sound)
- Authentication state

**Location:** `features/*/model/` or `app/store/`

#### Store Placement Rules (Strict)

- The global store (app/store/) is allowed ONLY for cross-cutting concerns:
  - theme
  - locale
  - global preferences
- All domain or feature-specific stores MUST live inside features/*/model/
- Entities must NOT define Zustand stores
- Pages must NOT define Zustand stores

### Form State (React Hook Form)

**Use for:**
- Form input management
- Validation
- Form submission

**Location:** `features/*/ui/`

## Naming Conventions

**Files:**
- Components: PascalCase (e.g., `WorkoutCard.tsx`)
- Hooks: camelCase with `use` prefix (e.g., `useTimer.ts`)
- Types, Utilities: camelCase (e.g., `types.ts`, `formatTime.ts`)
- Constants: SCREAMING_SNAKE_CASE

**Folders:**
- `kebab-case` (e.g., `create-workout/`)

**Components:**
- Feature components: `{Action}{Entity}` (e.g., `CreateWorkoutForm`)
- Entity components: `{Entity}{Type}` (e.g., `WorkoutCard`, `WorkoutList`)
- UI components: Descriptive names (e.g., `Button`, `Modal`)

## Common Patterns

### 1. Public API via index.ts

Each feature and entity should expose a clean public API:

```tsx
// features/create-workout/index.ts
export { CreateWorkoutForm } from './ui/CreateWorkoutForm';
export { useCreateWorkout } from './model/useCreateWorkout';
export type { WorkoutFormData } from './model/schema';

// Usage in page:
import { CreateWorkoutForm } from 'features/create-workout';
```

### 2. Type Co-location

Keep types close to where they're used.

### 3. Error Handling Strategy

Error handling must be centralized and consistent across the application.

#### 3.1. UI-Level Errors

Use React Error Boundaries for unexpected render/runtime failures.

```tsx
// shared/ui/ErrorBoundary/ErrorBoundary.tsx
export class ErrorBoundary extends React.Component {
  // Implementation
}

// Usage in app/index.tsx
<ErrorBoundary>
  <App />
</ErrorBoundary>
```

#### 3.2. Network-Level Errors (Axios)

All HTTP error handling must be centralized using Axios interceptors.

**Location:** shared/lib/api/client.ts

**Responsibilities:**
- Attach auth tokens
- Handle 401 globally (logout or refresh flow)
- Normalize error responses
- Log unexpected failures

No feature or entity should implement custom ad-hoc error parsing.

#### 3.3. Server State Errors (TanStack Query)

A global query error handler must be configured in QueryClient.

**Responsibilities:**
- Standardize retry strategy
- Prevent infinite retry loops
- Surface user-friendly errors
- Optionally integrate with notification system

**Example responsibilities:**
- Disable retry on 401
- Log unexpected 5xx errors
- Provide fallback UI behavior

Error handling must not be duplicated inside components.

## Anti-Patterns to Avoid

- ❌ Don't: Cross-import features ✅ Do: Extract to entities or shared
- ❌ Don't: Put business logic in pages ✅ Do: Use features and entities
- ❌ Don't: Mix server and client state ✅ Do: Use appropriate state management
