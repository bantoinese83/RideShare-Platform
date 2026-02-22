FROM node:18-slim

# Install openssl for Prisma
RUN apt-get update && apt-get install -y openssl libssl-dev && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy the entire monorepo
COPY . .

# Install all dependencies
RUN npm install

# Build the shared package
RUN npm run build:shared

# Build the specific service
WORKDIR /app/services/logging-service
RUN npx prisma generate
RUN npm run build
# Copy generated prisma client to dist so it can be found at runtime
RUN if [ -d "src/generated" ]; then cp -r src/generated dist/; fi

EXPOSE 3007

CMD ["npm", "start"]
