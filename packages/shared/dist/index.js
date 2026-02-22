'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.errorMiddleware =
  exports.AppError =
  exports.SharedLogger =
  exports.RideStatus =
  exports.Role =
    void 0;
exports.Role = {
  RIDER: 'RIDER',
  DRIVER: 'DRIVER',
};
exports.RideStatus = {
  REQUESTED: 'REQUESTED',
  ACCEPTED: 'ACCEPTED',
  ARRIVED: 'ARRIVED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
};
class SharedLogger {
  serviceName;
  producer;
  constructor(serviceName, producer) {
    this.serviceName = serviceName;
    this.producer = producer;
  }
  async log(level, message, metadata) {
    const logEntry = {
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
  info(msg, meta) {
    return this.log('info', msg, meta);
  }
  warn(msg, meta) {
    return this.log('warn', msg, meta);
  }
  error(msg, meta) {
    return this.log('error', msg, meta);
  }
  debug(msg, meta) {
    return this.log('debug', msg, meta);
  }
}
exports.SharedLogger = SharedLogger;
// --- Error Handling ---
class AppError extends Error {
  statusCode;
  message;
  isOperational;
  constructor(statusCode, message, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.message = message;
    this.isOperational = isOperational;
    Object.setPrototypeOf(this, AppError.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
}
exports.AppError = AppError;
const errorMiddleware = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  res.status(statusCode).json({
    status: statusCode < 500 ? 'fail' : 'error',
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};
exports.errorMiddleware = errorMiddleware;
