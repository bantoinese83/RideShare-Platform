# 🚖 RideShare Platform

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

An enterprise-grade, event-driven microservices ecosystem for global ride-sharing operations. Engineered for high availability, low latency, and massive scalability.

---

## �️ System Architecture

Our platform leverages a highly decoupled **Event-Driven Architecture (EDA)** to handle the complexities of real-time ride matching and global state consistency.

### Core Technology Stack
- **Frontend**: React 18, Vite, Lucide, Axios
- **Backend**: Node.js, TypeScript, Express
- **Messaging**: Apache Kafka (Event Bus)
- **Data Stores**: PostgreSQL (Persistence), Redis (Geo-spatial Caching)
- **Runtime**: Docker & Kubernetes-ready

---

## 🌟 Key Capabilities

- **Event-Driven Reliability**: Utilizes Kafka clusters to isolate core transactions from secondary side effects.
- **Sub-Second Matching**: Redis-backed geo-spatial engine for millisecond-latency driver discovery.
- **Real-Time Dynamic Pricing**: Intelligent demand-supply surge algorithms computed in real-time.
- **Unified Observability**: Distributed logging and health monitoring across the entire service mesh.
- **Zero-Trust Security**: Tier-1 security implementation with scoped JWT claims and centralized gateway validation.

---

## 📖 Knowledge Center

Dive into our granular documentation modules:

| Module | Description |
| :--- | :--- |
| [🏗 **System Architecture**](./docs/ARCHITECTURE.md) | Technical deep-dive into microservices, data flow, and design patterns. |
| [🛠 **Developer Guide**](./docs/DEVELOPMENT.md) | Local environment orchestration, coding standards, and monorepo workflow. |
| [✨ **Visual Standards**](./docs/DESIGN.md) | Design philosophy and UI/UX excellence. |
| [🩺 **System Reliability**](./docs/RELIABILITY.md) | Health checks, observability, and incident response. |
| [🐳 **Docker Orchestration**](./docs/DOCKER.md) | Deployment guides for infra-only vs. full-stack modes. |

---

## 🚀 Deployment & Local Orchestration

### Prerequisites
- **Node.js** (v20.x LTS recommended)
- **Docker Desktop** (latest stable)
- **NPM v10+**

### 1. Bootstrapping the Environment
Install the full workspace dependency tree and initialize the shared type-safe library.
```bash
npm install
npm run build:shared
```

### 2. Provisioning Infrastructure
Orchestrate the local persistence and messaging layer (Postgres, Redis, Kafka).
```bash
npm run start:infra
```

### 3. Database Initialization
Synchronize the schema across all distributed Postgres instances.
```bash
npm run migrate:dev
```

### 4. Continuous Development Mode
Launch the entire suite (7 services + 3 clients) with a single reactive command.
```bash
npm run dev
```

---

## 📡 Service Inventory

| Service | Port | Domain Strategy |
| :--- | :--- | :--- |
| `api-gateway` | 3000 | Central Ingress, Auth Enforcement, Global Rate Limiting |
| `user-service` | 3001 | Identity Identity, RBAC Management, Profile Lifecycle |
| `ride-service` | 3002 | Distributed Trip Lifecycle, Driver-Rider Matching |
| `location-service` | 3003 | High-frequency Geo-spatial Tracking via Redis |
| `payment-service` | 3004 | PCI-compliant Stripe Integration, Financial Ledgers |
| `notification-svc`| 3005 | Async Push/Email Notification Consumer |
| `pricing-service` | 3006 | Dynamic Surge Multiplier Engine |
| `logging-service` | 3007 | Structured Log Aggregator & Alerting Engine |

---

## 📱 Application Ecosystem

- **Rider Experience** (Port 5173): Native-feel web app for real-time ride booking.
- **Driver Terminal** (Port 5174): High-reliability interface for ride acceptance and earnings tracking.
- **Executive Dashboard** (Port 5175): Full-spectrum administrative control and system observability.

---

© 2026 RideShare Platform Engineering. All rights reserved.
