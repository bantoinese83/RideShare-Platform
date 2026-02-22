import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Kafka, Producer } from 'kafkajs';
import { PrismaClient } from './generated/client';
import { RideStatus, SharedLogger } from '@ride-share/shared';
import { z } from 'zod';

dotenv.config();

const app = express();
const port = process.env.PORT || 3002;
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

const rideRequestSchema = z.object({
  riderId: z.string().uuid(),
  pickupLat: z.number(),
  pickupLng: z.number(),
  pickupAddress: z.string(),
  destLat: z.number(),
  destLng: z.number(),
  destAddress: z.string(),
  totalFare: z.number(),
  baseFare: z.number(),
  surgeMultiplier: z.number(),
});

const kafka = new Kafka({
  clientId: 'ride-service',
  brokers: [process.env.KAFKA_BROKER || 'localhost:29092'],
});

const producer: Producer = kafka.producer();
let logger: SharedLogger;

const setup = async () => {
  await producer.connect();
  logger = new SharedLogger('ride-service', producer);
  console.log('Connected to Kafka producer and Logger initialized');
};

setup().catch(console.error);

// Global Error Handler
const errorHandler = (err: Error, _req: Request, res: Response, _next: NextFunction) => {
  logger.error('Unhandled Error', { error: err.message, stack: err.stack });
  res.status(500).json({ error: 'Internal Server Error', message: err.message });
};

app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ride-service is healthy' });
});

app.post('/rides/request', async (req: Request, res: Response) => {
  try {
    const data = rideRequestSchema.parse(req.body);

    const ride = await prisma.ride.create({
      data: {
        ...data,
        status: RideStatus.REQUESTED,
      },
    });

    await producer.send({
      topic: 'ride_requested',
      messages: [{ value: JSON.stringify(ride) }],
    });

    await logger.info(`New ride requested: ${ride.id}`, { rideId: ride.id, riderId: ride.riderId });

    res.status(202).json(ride);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: err.issues });
    }
    logger.error('Ride request failed', { error: (err as Error).message });
    res.status(500).json({ error: 'Failed to request ride' });
  }
});

app.post('/rides/accept', async (req: Request, res: Response) => {
  const { rideId, driverId } = req.body;
  try {
    const ride = await prisma.ride.update({
      where: { id: rideId },
      data: { driverId, status: RideStatus.ACCEPTED },
    });

    await producer.send({
      topic: 'ride_accepted',
      messages: [{ value: JSON.stringify(ride) }],
    });

    await logger.info(`Ride accepted: ${ride.id} by driver ${driverId}`, { rideId, driverId });

    res.json(ride);
  } catch (err) {
    logger.warn('Failed to accept ride', { rideId, driverId, error: (err as Error).message });
    res.status(404).json({ error: 'Ride not found' });
  }
});

app.patch('/rides/:id/status', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    const ride = await prisma.ride.update({
      where: { id },
      data: { status: status as RideStatus },
    });

    await producer.send({
      topic: 'ride_status_updated',
      messages: [{ value: JSON.stringify(ride) }],
    });

    await logger.info(`Ride ${id} status updated to ${status}`, { rideId: id, status });

    res.json(ride);
  } catch (err) {
    res.status(404).json({ error: 'Ride not found' });
  }
});

app.use(errorHandler);

app.listen(port, () => {
  console.log(`Ride Service running on port ${port}`);
});
