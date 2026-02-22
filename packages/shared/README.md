# @ride-share/shared

Core shared library for the RideShare microservices platform.

## 📦 Features

- **Strict Typing**: Full TypeScript interfaces for User, Ride, and API responses.
- **Elite Logger**: Kafka-backed `SharedLogger` for centralized observability.
- **Resilient Error Handling**: Standardized `AppError` and `errorMiddleware`.

## 🚀 Usage

### Logging

```typescript
import { SharedLogger } from '@ride-share/shared';

const logger = new SharedLogger('your-service', kafkaProducer);
await logger.info('Action performed', { userId: '123' });
```

### Error Handling

```typescript
import { AppError, errorMiddleware } from '@ride-share/shared';

// Throw a functional error
throw new AppError(400, 'Invalid request data');

// Use common middleware in Express
app.use(errorMiddleware);
```

### Types

```typescript
import { Ride, RideStatus } from '@ride-share/shared';
```
