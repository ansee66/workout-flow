# Stage 1: Base image for building
FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache libc6-compat

# Stage 2: Install dependencies with cache mount (monorepo-aware)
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

# Stage 3: Build stage
FROM deps AS builder
WORKDIR /app/packages/client

# Copy root tsconfig.json (needed for workspace tsconfig extends)
COPY tsconfig.json /app/

# Copy source code
COPY packages/client/src ./src
COPY packages/client/public ./public
COPY packages/client/index.html ./
COPY packages/client/vite.config.ts ./
COPY packages/client/tsconfig.json ./
COPY packages/client/tsconfig.node.json ./
COPY packages/client/postcss.config.js ./
COPY packages/client/tailwind.config.ts ./

# Build the application
RUN npm run build

# Stage 4: Production stage with nginx
FROM nginx:alpine AS production

# Copy custom nginx configuration
COPY packages/client/nginx.conf /etc/nginx/conf.d/default.conf

# Copy built files from builder
COPY --from=builder /app/packages/client/dist /usr/share/nginx/html

# Add healthcheck
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --quiet --tries=1 --spider http://localhost/health || exit 1

# Expose port
EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
