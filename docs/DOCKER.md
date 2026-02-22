# 🐳 Docker Orchestration Guide

This document provides comprehensive instructions for containerizing and deploying the RideShare platform using Docker.

## 🏗️ Orchestration Strategies

We provide two primary Docker Compose configurations depending on your objective:

| Strategy | Config File | Use Case |
| :--- | :--- | :--- |
| **Infrastructure Only** | `docker-compose.yml` | Recommended for active development. Runs Postgres, Redis, and Kafka in containers while you run services natively with HMR. |
| **Full Platform Build** | `docker-compose.full.yml` | Recommended for production-parity testing, QA, and CI/CD validation. Containerizes the entire service mesh and all frontend apps. |

---

## 🛠️ Strategy 1: Local Development (Infra Only)

Use this when you want to write code and see instant changes via `npm run dev`.

### 1. Start the Backbone
```bash
# Spins up Postgres, Redis, Zookeeper, and Kafka
npm run start:infra
```

### 2. Verify Connectivity
Ensure your local `.env` files point to `localhost`:
- Kafka: `localhost:29092`
- Redis: `redis://localhost:6379`
- Postgres: `postgresql://ride_user:ride_password@localhost:5432/ride_share`

### 3. Tear Down
```bash
npm run stop:infra
```

---

## 🚀 Strategy 2: Full Stack Isolation (Recommended for QA)

Use this to see exactly how the platform behaves in a production-like network environment.

### 1. Build & Launch
This command builds all microservices from the root context, ensuring `@ride-share/shared` is correctly linked.
```bash
docker-compose -f docker-compose.full.yml up --build
```

### 2. Network Topology
In this mode, services communicate over a private Docker network:
- **Internal Aliases**: `user-service:3001`, `kafka:9092`, etc.
- **External Exposure**: The `api-gateway` is exposed at `localhost:3000`.

### 3. Database Management
Since migrations are handled per-service, the services will attempt to run `prisma migrate` on startup. Ensure `postgres` is healthy before services begin their initialization.

---

## 📦 Container Specifications

### Microservice Base Image
All services utilize `node:18-slim` to minimize image size while maintaining compatibility with Prisma's native binaries (`openssl`).

### Multi-Stage Considerations
Our Dockerfiles are optimized to:
1.  **Install** dependencies at the root workspace level.
2.  **Build** the shared library first.
3.  **Generate** Prisma clients for the specific domain.
4.  **Target** the specific service build.

## 🩺 Monitoring Containers

Use the following commands to monitor the health of your containerized grid:
```bash
# View real-time logs for a specific service
docker logs -f user-service

# Check resource utilization
docker stats

# Access a service shell (for debugging)
docker exec -it ride-service sh
```

---
*"Containers: Write once, run everywhere."*
