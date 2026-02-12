# Stage 1: Base image
FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache libc6-compat

# Stage 2: Install ALL dependencies (monorepo-aware)
FROM base AS deps
WORKDIR /app

# Copy root package.json and lockfile
COPY package*.json ./

# Copy all workspace package.json files
COPY packages/server/package*.json ./packages/server/
COPY packages/client/package*.json ./packages/client/
COPY packages/shared/package*.json ./packages/shared/

# Install all dependencies for the entire monorepo
RUN --mount=type=cache,target=/root/.npm,sharing=locked \
    npm ci --prefer-offline --no-audit

# Stage 3: Generate Prisma Client
FROM deps AS prisma
WORKDIR /app/packages/server

# Copy prisma schema
COPY packages/server/prisma ./prisma

# Generate Prisma Client
RUN --mount=type=cache,target=/root/.npm,sharing=locked \
    npx prisma generate

# Stage 4: Build stage
FROM prisma AS builder
WORKDIR /app/packages/server

# Copy root tsconfig.json (needed for workspace tsconfig extends)
COPY tsconfig.json /app/

# Copy source code
COPY packages/server/src ./src
COPY packages/server/tsconfig.json ./

# Build TypeScript
RUN npm run build

# Stage 5: Production stage - minimal image
FROM base AS production
WORKDIR /app

# Copy root package files for production install
COPY package*.json ./
COPY packages/server/package*.json ./packages/server/

# Install ONLY production dependencies
RUN --mount=type=cache,target=/root/.npm,sharing=locked \
    npm ci --prefer-offline --no-audit --omit=dev --workspace=server

# Copy prisma schema and generate client for production
COPY --from=prisma /app/packages/server/prisma ./packages/server/prisma
WORKDIR /app/packages/server
RUN --mount=type=cache,target=/root/.npm,sharing=locked \
    npx prisma generate

# Copy built application from builder
COPY --from=builder /app/packages/server/dist ./dist

# Copy package.json
COPY --from=builder /app/packages/server/package.json ./

# Set production environment
ENV NODE_ENV=production

# Expose port
EXPOSE 4000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
    CMD node -e "require('http').get('http://localhost:4000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Run migrations and start the application
CMD sh -c "npx prisma migrate deploy && node dist/server.js"
