# 🏗️ Architecture & Core Design

The RideShare platform is architected for **high availability**, **low latency**, and **eventual consistency**. It leverages a microservices-driven approach with a centralized event backbone.

## 📐 Design Philosophy

Our architecture adheres to several key distributed system patterns:
1.  **API Gateway Pattern**: A single entry point for all client requests, handling cross-cutting concerns (authentication, rate limiting, and aggregation).
2.  **Database per Service**: Every microservice owns its own database instance, ensuring strict domain isolation and preventing the "God Database" anti-pattern.
3.  **Event-Driven Communication**: Core business flows (e.g., ride lifecycle) emit events to **Apache Kafka**, allowing non-blocking communication and secondary side-effect processing.
4.  **CQRS (Command Query Responsibility Segregation)**: Write-heavy events (ride tracking) are separated from the read-heavy aggregate queries (admin health).

## 📡 Messaging Infrastructure

### Apache Kafka Topics
| Topic | Content | Primary Producer | Consumer(s) |
| :--- | :--- | :--- | :--- |
| `ride_requested` | Ride details (ID, Rider, Location) | `ride-service` | `pricing-service`, `notification-svc` |
| `ride_accepted` | Driver-Rider pairing | `ride-service` | `location-service`, `notification-svc` |
| `system_logs` | Structured application logs | `SharedLogger` (Global) | `logging-service` |
| `system_alerts` | Critical system failures | `logging-service` | `notification-svc` |

## 📍 Geo-Spatial Strategy

Real-time driver tracking is the heartbeat of the platform.
- **Ingestion**: `location-service` receives high-frequency MQTT/HTTP updates from drivers.
- **Indexing**: Locations are cached in **Redis** via `GEOADD`.
- **Querying**: Proximity searches use `GEORADIUS` to find drivers within a specific radius of the rider, providing sub-10ms response times.

---

## 🏗️ High-Level Topology

```mermaid
graph TB
    subgraph Clients
        Rider[Rider App]
        Driver[Driver App]
        Admin[Admin Console]
    end

    subgraph "Ingress Control"
        GW[API Gateway]
    end

    subgraph "Business Domain"
        UserSvc[User Service]
        RideSvc[Ride Service]
        PriceSvc[Pricing Service]
        PaySvc[Payment Service]
    end

    subgraph "Real-Time Layer"
        LocSvc[Location Service]
        Redis[(Redis)]
    end

    subgraph "Reliability Layer"
        Kafka{{Kafka Event Bus}}
        LogSvc[Logging Service]
        NotifSvc[Notification Service]
    end

    Clients <--> GW
    GW --> UserSvc
    GW --> RideSvc
    GW --> PriceSvc
    GW --> PaySvc
    
    RideSvc -- Publishes --> Kafka
    Kafka -- Subscribes --> NotifSvc
    Kafka -- Subscribes --> LogSvc

    LocSvc <--> Redis
```

---
*"Building for the next million rides."*
