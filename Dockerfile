# Stage 1: Build stage
FROM node:20-alpine AS build

WORKDIR /app

# Install dependencies for both (merged in root)
COPY package*.json ./
RUN npm install

# Build the frontend
COPY . .
RUN npm run build

# Stage 2: Final image
FROM node:20-alpine
WORKDIR /app

# Runtime dependencies
RUN apk add --no-cache python3 make g++

COPY package*.json ./
RUN npm install --only=production

# Copy built frontend assets
COPY --from=build /app/dist ./dist
# Copy backend code
COPY --from=build /app/server ./server

# Data directory for SQLite
RUN mkdir -p server/data

EXPOSE 3001

CMD ["node", "server/server.js"]
