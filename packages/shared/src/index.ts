export const Role = {
  RIDER: 'RIDER',
  DRIVER: 'DRIVER',
} as const;

export type Role = (typeof Role)[keyof typeof Role];

export const RideStatus = {
  REQUESTED: 'REQUESTED',
  ACCEPTED: 'ACCEPTED',
  ARRIVED: 'ARRIVED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

export type RideStatus = (typeof RideStatus)[keyof typeof RideStatus];

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
}

export interface Ride {
  id: string;
  riderId: string;
  driverId?: string | null;
  pickupLat: number;
  pickupLng: number;
  pickupAddress: string;
  destLat: number;
  destLng: number;
  destAddress: string;
  status: RideStatus;
  baseFare: number;
  surgeMultiplier: number;
  totalFare: number;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  token: string;
  user: Omit<User, 'createdAt' | 'updatedAt'>;
}

export interface PricingResponse {
  baseFare: number;
  ratePerKm: number;
  distance: number;
  surgeMultiplier: number;
  total: string;
}

export type LogMetadata = Record<string, unknown>;

export interface LogMessage {
  service: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  metadata?: LogMetadata;
  timestamp?: number;
}

export interface HealthService {
  name: string;
  status: 'UP' | 'DOWN';
  latency: string;
}

export interface HealthData {
  services: HealthService[];
}

export interface KafkaProducer {
  send(payload: { topic: string; messages: { value: string }[] }): Promise<unknown>;
}

export class SharedLogger {
  constructor(
    private serviceName: string,
    private producer: KafkaProducer,
  ) {}

  async log(level: LogMessage['level'], message: string, metadata?: LogMetadata) {
    const logEntry: LogMessage = {
      service: this.serviceName,
      level,
      message,
      metadata,
      timestamp: Date.now(),
    };

    console.log(`[${level.toUpperCase()}] ${this.serviceName}: ${message}`);

    try {
      await this.producer.send({
        topic: 'system_logs',
        messages: [{ value: JSON.stringify(logEntry) }],
      });
    } catch (err) {
      console.error('Failed to send log to Kafka', err);
    }
  }

  info(msg: string, meta?: LogMetadata) {
    return this.log('info', msg, meta);
  }
  warn(msg: string, meta?: LogMetadata) {
    return this.log('warn', msg, meta);
  }
  error(msg: string, meta?: LogMetadata) {
    return this.log('error', msg, meta);
  }
  debug(msg: string, meta?: LogMetadata) {
    return this.log('debug', msg, meta);
  }
}

// --- Error Handling ---

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public isOperational = true,
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorMiddleware = (
  err: { statusCode?: number; message?: string; stack?: string },
  _req: unknown,
  res: { status: (code: number) => { json: (data: object) => void } },
  _next: unknown,
) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    status: statusCode < 500 ? 'fail' : 'error',
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};
