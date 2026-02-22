import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import Stripe from 'stripe';
import { Kafka } from 'kafkajs';

dotenv.config();

const app = express();
const port = process.env.PORT || 3004;
const _stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_example', {
  apiVersion: '2022-11-15' as never,
});

app.use(cors());
app.use(express.json());

const kafka = new Kafka({
  clientId: 'payment-service',
  brokers: [process.env.KAFKA_BROKER || 'localhost:29092'],
});

const producer = kafka.producer();

const runKafka = async () => {
  await producer.connect();
};

runKafka().catch(console.error);

app.post('/payments/process', async (req, res) => {
  const { amount, rideId, userId } = req.body;

  // In a real app, you would create a PaymentIntent with Stripe here

  // Emit event to Kafka
  await producer.send({
    topic: 'payment_processed',
    messages: [
      {
        value: JSON.stringify({ userId, rideId, amount, status: 'success', timestamp: Date.now() }),
      },
    ],
  });

  res.json({ success: true, message: 'Payment processed successfully' });
});

app.get('/health', (req, res) => {
  res.json({ status: 'payment-service is healthy' });
});

app.listen(port, () => {
  console.log(`Payment Service running on port ${port}`);
});
