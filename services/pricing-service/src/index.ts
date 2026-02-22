import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Kafka } from 'kafkajs';

dotenv.config();

const app = express();
const port = process.env.PORT || 3006;

app.use(cors());
app.use(express.json());

// In-memory surge multiplier for demo
let surgeMultiplier = 1.0;

const kafka = new Kafka({
  clientId: 'pricing-service',
  brokers: [process.env.KAFKA_BROKER || 'localhost:29092'],
});

const consumer = kafka.consumer({ groupId: 'pricing-group' });

const runKafka = async () => {
  await consumer.connect();
  await consumer.subscribe({ topics: ['ride_requested'], fromBeginning: true });

  await consumer.run({
    eachMessage: async ({ topic: _, message: __ }) => {
      // Logic to increase surge based on frequent requests
      surgeMultiplier = Math.min(3.0, surgeMultiplier + 0.1);
      console.log(`Demand increased, surge multiplier: ${surgeMultiplier}`);

      // Auto-cool down after some time
      setTimeout(() => {
        surgeMultiplier = Math.max(1.0, surgeMultiplier - 0.05);
        console.log(`Surge cooling down, multiplier: ${surgeMultiplier}`);
      }, 30000);
    },
  });
};

runKafka().catch(console.error);

app.get('/pricing/calculate', (req, res) => {
  const { distance } = req.query;
  const baseFare = 5.0;
  const ratePerKm = 1.5;
  const d = parseFloat(distance as string) || 5;

  const total = (baseFare + d * ratePerKm) * surgeMultiplier;

  res.json({
    baseFare,
    ratePerKm,
    distance: d,
    surgeMultiplier,
    total: total.toFixed(2),
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'pricing-service is healthy' });
});

app.listen(port, () => {
  console.log(`Pricing Service running on port ${port}`);
});
