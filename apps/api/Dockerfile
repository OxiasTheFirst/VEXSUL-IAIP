FROM node:22-slim AS builder

RUN apt-get update && apt-get install -y openssl

WORKDIR /app

COPY package*.json ./
COPY apps/api/package.json ./apps/api/
COPY packages/database/package.json ./packages/database/

# Install all dependencies for build
RUN npm ci

COPY . .

# Generate Prisma client and build API
RUN npm run generate --workspace=packages/database
RUN npm run build --workspace=apps/api

# Stage 2: Runner
FROM node:22-slim AS runner

RUN apt-get update && apt-get install -y openssl procps && rm -rf /var/lib/apt/lists/*

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=4000

COPY package*.json ./
COPY apps/api/package.json ./apps/api/
COPY packages/database/package.json ./packages/database/

# Install production dependencies
RUN npm ci --omit=dev

# Copy Prisma schema and migrations (needed for npx prisma migrate deploy)
COPY --from=builder /app/packages/database/prisma ./packages/database/prisma

# Regenerate Prisma Client in the prod node_modules
RUN cd packages/database && npx prisma generate

# Copy compiled API
COPY --from=builder /app/apps/api/dist ./apps/api/dist

# Expose API port
EXPOSE 4000

CMD ["node", "apps/api/dist/main.js"]
