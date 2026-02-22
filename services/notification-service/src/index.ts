import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Kafka, Consumer, EachMessageHandler } from 'kafkajs';
import { SharedLogger } from '@ride-share/shared';

dotenv.config();

const app = express();
const port = process.env.PORT || 3005;

app.use(cors());
app.use(express.json());

const kafka = new Kafka({
  clientId: 'notification-service',
  brokers: [process.env.KAFKA_BROKER || 'localhost:29092'],
});

const consumer: Consumer = kafka.consumer({ groupId: 'notification-group' });
const producer = kafka.producer();
let logger: SharedLogger;

const runKafka = async (): Promise<void> => {
  await consumer.connect();
  await producer.connect();
  logger = new SharedLogger('notification-service', producer);

  await consumer.subscribe({
    topics: ['ride_requested', 'location_updated', 'payment_processed', 'system_alerts'],
    fromBeginning: false,
  });

  const eachMessage: EachMessageHandler = async ({ topic, message }) => {
    const data = JSON.parse(message.value?.toString() || '{}');

    if (topic === 'system_alerts') {
      await logger.error(` [CRITICAL ALERT] ${data.message}`, {
        service: data.service,
        timestamp: new Date(data.timestamp).toISOString(),
      });
    } else {
      await logger.info(`Notification Service received [${topic}]:`, data);
    }
  };

  await consumer.run({ eachMessage });
};

runKafka().catch(console.error);

app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'notification-service is healthy' });
});

app.listen(port, () => {
  console.log(`Notification Service (with Alerts) running on port ${port}`);
});
