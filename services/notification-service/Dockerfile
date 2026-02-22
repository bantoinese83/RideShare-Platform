FROM node:18-alpine

WORKDIR /app

# Copy the entire monorepo
COPY . .

# Install all dependencies (including shared)
RUN npm install

# Build the shared package
RUN npm run build:shared

# Build the specific service
WORKDIR /app/services/notification-service
RUN npm run build

EXPOSE 3005

CMD ["node", "dist/index.js"]
