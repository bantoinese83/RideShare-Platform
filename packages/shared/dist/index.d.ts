export declare const Role: {
  readonly RIDER: 'RIDER';
  readonly DRIVER: 'DRIVER';
};
export type Role = (typeof Role)[keyof typeof Role];
export declare const RideStatus: {
  readonly REQUESTED: 'REQUESTED';
  readonly ACCEPTED: 'ACCEPTED';
  readonly ARRIVED: 'ARRIVED';
  readonly IN_PROGRESS: 'IN_PROGRESS';
  readonly COMPLETED: 'COMPLETED';
  readonly CANCELLED: 'CANCELLED';
};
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
export interface KafkaProducer {
  send(payload: {
    topic: string;
    messages: {
      value: string;
    }[];
  }): Promise<any>;
}
export declare class SharedLogger {
  private serviceName;
  private producer;
  constructor(serviceName: string, producer: KafkaProducer);
  log(level: LogMessage['level'], message: string, metadata?: LogMetadata): Promise<void>;
  info(msg: string, meta?: LogMetadata): Promise<void>;
  warn(msg: string, meta?: LogMetadata): Promise<void>;
  error(msg: string, meta?: LogMetadata): Promise<void>;
  debug(msg: string, meta?: LogMetadata): Promise<void>;
}
export declare class AppError extends Error {
  statusCode: number;
  message: string;
  isOperational: boolean;
  constructor(statusCode: number, message: string, isOperational?: boolean);
}
export declare const errorMiddleware: (err: any, req: any, res: any, next: any) => void;
