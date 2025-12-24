# Multi-stage Dockerfile for SIau Frontend (React + Vite)

# Stage 1: Build the React app
FROM node:20-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies (respects the overrides for rolldown-vite)
RUN npm install

# Copy source code
COPY . .

# Build the production assets (outputs to /dist)
RUN npm run build

# Stage 2: Serve with Nginx
FROM nginx:alpine

# Copy built assets from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy custom Nginx config for SPA routing
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 80
EXPOSE 80

# Nginx runs by default
CMD ["nginx", "-g", "daemon off;"]
