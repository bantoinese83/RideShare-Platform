FROM node:18-alpine

WORKDIR /app

# Copy the entire monorepo
COPY . .

# Install all dependencies using the root package-lock.json to preserve workspace links
RUN npm install

# Build the shared package first
RUN npm run build:shared

# Build the specific app (no need for a second npm install in a properly linked workspace)
WORKDIR /app/apps/admin-dashboard
RUN npm run build

# Install a simple web server
RUN npm install -g serve

EXPOSE 5175

CMD ["serve", "-s", "dist", "-l", "5175"]
