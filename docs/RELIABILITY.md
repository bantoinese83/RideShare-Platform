# 🩺 Observability & System Reliability

This document outlines the operational framework for monitoring, logging, and maintaining the RideShare ecosystem.

## 🪵 Centralized Observability

Our platform utilizes the **K.E.L.P.** stack (Kafka, Express, Logging, PostgreSQL) for 360-degree observability.

### 1. Structured Logging
Every service utilizes a singleton `SharedLogger` (inherited from `@ride-share/shared`) that ensures log consistency.
- **Log ID**: Correlation IDs are injected into headers to track requests across services.
- **Schema**:
    ```json
    {
      "correlationId": "uuid",
      "timestamp": 1677000000,
      "service": "ride-service",
      "level": "error",
      "message": "Stripe timeout",
      "metadata": { "rideId": "abc", "retryCount": 3 }
    }
    ```

### 2. Live Stream Monitoring
Log streams can be monitored in real-time through:
1.  **Admin Console**: Navigate to the `Live Logs` tab for a streaming websocket view of system telemetry.
2.  **CLI**: `docker logs -f service-name` for low-level standard output.

## 🏥 Health Check Strategy

### Liveness vs Readiness
- **Liveness**: `/health` checks if the HTTP server is responsive.
- **Readiness**: `GET /health/all` on the API Gateway verifies that all critical dependencies (Kafka, Redis, Downstream APIs) are reachable.

| Endpoint | Responsibility | Performance Target |
| :--- | :--- | :--- |
| `GET /health` | Individual service heartbeat | < 5ms |
| `GET /health/all` | Aggregate system health + latency matrix | < 500ms |

## 🚨 Incident Management

### Automated Escalation
1.  **Detection**: `logging-service` detects an `error` log in the Kafka stream.
2.  **Classification**: Error is categorized by severity (P1 - Critical, P2 - Warning).
3.  **Action**: P1 errors are pushed to the `system_alerts` topic.
4.  **Reaction**: `notification-service` consumes the alert and triggers a high-priority alert (Webhook/Slack).

## 🧹 Maintenance & Operations

### Data Retention
A daily cron job in the `logging-service` executes at `00:00:00` to purge historical log data older than 7 days. This maintains consistent query performance on indexed log fields.

### Disaster Recovery
To perform a hard-reset of the local infrastructure and clear messaging state:
```bash
npm run stop:infra
npm run start:infra
```

---
*"Uptime is not just a metric, it's our promise."*
