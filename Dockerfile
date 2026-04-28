# ── Build Stage ────────────────────────────────────────────────────────────────
FROM node:20-alpine AS base

WORKDIR /app

# Install dependencies
COPY backend/package*.json ./backend/
RUN cd backend && npm install --omit=dev

# Copy source
COPY backend/ ./backend/
COPY frontend/ ./frontend/

# ── Runtime ────────────────────────────────────────────────────────────────────
EXPOSE 5000

ENV NODE_ENV=production

WORKDIR /app/backend

CMD ["node", "server.js"]
