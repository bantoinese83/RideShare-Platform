import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server, Socket } from 'socket.io';
import { createClient, RedisClientType } from 'redis';
import { Kafka, Producer } from 'kafkajs';
import { SharedLogger } from '@ride-share/shared';

dotenv.config();

const app = express();
const port = process.env.PORT || 3003;
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: '*' },
});

app.use(cors());
app.use(express.json());

const redisClient: RedisClientType = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379',
});

const kafka = new Kafka({
  clientId: 'location-service',
  brokers: [process.env.KAFKA_BROKER || 'localhost:29092'],
});

const producer: Producer = kafka.producer();
let logger: SharedLogger;

const setup = async (): Promise<void> => {
  await redisClient.connect();
  await producer.connect();
  logger = new SharedLogger('location-service', producer);
  console.log('Location service initialized');
};

setup().catch(console.error);

interface UpdateLocationData {
  userId: string;
  lat: number;
  lng: number;
}

io.on('connection', (socket: Socket) => {
  socket.on('update_location', async (data: UpdateLocationData) => {
    const { userId, lat, lng } = data;

    try {
      await redisClient.geoAdd('drivers_locations', {
        longitude: lng,
        latitude: lat,
        member: userId,
      });

      await producer.send({
        topic: 'location_updated',
        messages: [{ value: JSON.stringify({ userId, lat, lng, timestamp: Date.now() }) }],
      });

      socket.emit('location_synced', { success: true });
    } catch (err) {
      if (logger)
        await logger.error('Failed to update location', { userId, error: (err as Error).message });
    }
  });
});

app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'location-service is healthy' });
});

httpServer.listen(port, () => {
  console.log(`Location Service running on port ${port}`);
});
