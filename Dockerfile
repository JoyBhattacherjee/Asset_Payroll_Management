# ── Build a lean production image ───────────────────────────
FROM node:20-alpine AS base
WORKDIR /app

# Install only production dependencies first (better layer caching).
COPY package*.json ./
RUN npm ci --omit=dev

# Copy application source.
COPY src ./src
COPY scripts ./scripts

# Run as an unprivileged user.
USER node

ENV NODE_ENV=production
EXPOSE 5000

# Basic container healthcheck against the API health endpoint.
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "require('http').get('http://localhost:'+(process.env.PORT||5000)+(process.env.API_PREFIX||'/api/v1')+'/health',r=>process.exit(r.statusCode===200?0:1)).on('error',()=>process.exit(1))"

CMD ["node", "src/server.js"]
