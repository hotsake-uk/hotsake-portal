# Use the official Bun image
FROM oven/bun:1 as base
WORKDIR /app

# Install dependencies in a separate layer for better caching
FROM base AS install
COPY package.json bun.lockb* ./
RUN bun install --frozen-lockfile

# Build stage (if needed for production optimizations)
FROM base AS build
COPY --from=install /app/node_modules ./node_modules
COPY . .

# Production stage
FROM base AS production
WORKDIR /app

# Copy necessary files
COPY --from=install /app/node_modules ./node_modules
COPY --from=build /app/server.ts ./
COPY --from=build /app/package.json ./
COPY --from=build /app/tsconfig.json ./
COPY --from=build /app/lib ./lib
COPY --from=build /app/components ./components
COPY --from=build /app/routes ./routes
COPY --from=build /app/public ./public

# Create a non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# Change ownership of the app directory
RUN chown -R nodejs:nodejs /app

# Switch to non-root user
USER nodejs

# Expose port (default 3000, can be overridden with PORT env var)
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD bun --eval "fetch('http://localhost:3000/').then(() => process.exit(0)).catch(() => process.exit(1))"

# Start the application
CMD ["bun", "run", "server.ts"]