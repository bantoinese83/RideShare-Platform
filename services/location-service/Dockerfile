FROM node:18-alpine

WORKDIR /app

# Copy the entire monorepo
COPY . .

# Install all dependencies (including shared)
RUN npm install

# Build the shared package
RUN npm run build:shared

# Build the specific service
WORKDIR /app/services/location-service
RUN npm run build

EXPOSE 3003

CMD ["node", "dist/index.js"]
