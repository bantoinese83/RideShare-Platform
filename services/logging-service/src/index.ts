import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Kafka } from 'kafkajs';
import { PrismaClient } from './generated/client';
import cron from 'node-cron';

dotenv.config();

const app = express();
const port = process.env.PORT || 3007;
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

const kafka = new Kafka({
  clientId: 'logging-service',
  brokers: [process.env.KAFKA_BROKER || 'localhost:29092'],
});

const consumer = kafka.consumer({ groupId: 'logging-group' });
const producer = kafka.producer();

const runService = async () => {
  await consumer.connect();
  await producer.connect();
  await consumer.subscribe({ topic: 'system_logs', fromBeginning: false });

  await consumer.run({
    eachMessage: async ({ message }) => {
      const logData = JSON.parse(message.value?.toString() || '{}');
      try {
        const log = await prisma.log.create({
          data: {
            service: logData.service,
            level: logData.level || 'info',
            message: logData.message,
            metadata: logData.metadata || {},
            timestamp: new Date(logData.timestamp || Date.now()),
          },
        });

        // ALERTING: If it's a critical error, alert via Kafka
        if (log.level === 'error') {
          await producer.send({
            topic: 'system_alerts',
            messages: [{ value: JSON.stringify({ ...log, type: 'CRITICAL_ERROR' }) }],
          });
        }
      } catch (err) {
        console.error('Failed to process log', err);
      }
    },
  });
};

// Automated Log Rotation: Every day at midnight
cron.schedule('0 0 * * *', async () => {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const deleted = await prisma.log.deleteMany({
    where: { timestamp: { lt: sevenDaysAgo } },
  });

  console.log(`[Log Rotation] Purged ${deleted.count} old logs.`);
});

runService().catch(console.error);

app.get('/logs', async (req, res) => {
  const logs = await prisma.log.findMany({
    orderBy: { timestamp: 'desc' },
    take: 50,
  });
  res.json(logs);
});

app.get('/health', (req, res) => {
  res.json({ status: 'logging-service is healthy' });
});

app.listen(port, () => {
  console.log(`Logging Service (with Rotation & Alerts) running on port ${port}`);
});
