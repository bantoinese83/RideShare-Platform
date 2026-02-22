# Developer Guide

Welcome to the RideShare platform development guide. This monorepo is managed with **NPM Workspaces**.

## 🏗 Repository Structure

- `apps/`: Frontend applications (React/Vite).
- `services/`: Node.js/TypeScript microservices.
- `packages/`: Shared libraries (e.g., `@ride-share/shared`).
- `infra/`: Docker and infrastructure configuration.

## 🛠 Prerequisites

- **Node.js**: v18 or higher.
- **Docker & Docker Compose**: For local infrastructure.
- **PostgreSQL Client**: For direct database access.

## 🚀 Development Workflow

### 1. Initial Setup

Install all dependencies and build the shared package:

```bash
npm install
npm run build:shared
```

### 2. Infrastructure Setup

Spin up Postgres, Redis, and Kafka. We utilize Docker Compose to manage these stateful dependencies locally.
```bash
npm run start:infra
```
*See [Docker Orchestration](./DOCKER.md) for advanced configurations (e.g., full-stack mode).*

### 3. Database Sync

Run migrations for all microservices:

```bash
npm run migrate:dev
```

### 4. Running the Platform

Start everything (Services + Apps + Admin) in one command:

```bash
npm run dev
```

## 📐 Coding Standards

### Shared Types

**NEVER** redefine enums or interfaces that are used by multiple services. Always add them to `packages/shared/src/index.ts` and rebuild the shared package.

### Error Handling

Always use the `SharedLogger` and wrap route handlers to catch unexpected errors. The `api-gateway` will handle 401/403 status codes automatically if JWTs are invalid.

### Testing

Each service should have unit tests using **Vitest**.

```bash
# Example
cd services/user-service && npm test
```
