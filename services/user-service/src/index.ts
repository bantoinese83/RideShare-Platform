import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from './generated/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Role } from '@ride-share/shared';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'supersecret_ride_key';

app.use(cors());
app.use(express.json());

// Global Error Handler
const errorHandler = (err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal Server Error', message: err.message });
};

// Registration
app.post('/users/register', async (req: Request, res: Response) => {
  const { email, password, name, role } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: (role as Role) || Role.RIDER,
      },
    });

    const { password: _, ...userWithoutPassword } = user;
    res.status(201).json(userWithoutPassword);
  } catch (err: unknown) {
    res.status(400).json({ error: 'User already exists or invalid data' });
  }
});

// Login
app.post('/users/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, {
    expiresIn: '24h',
  });

  res.json({
    token,
    user: { id: user.id, email: user.email, name: user.name, role: user.role },
  });
});

// Profile
app.get('/users/profile/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const user = await prisma.user.findUnique({ where: { id } });

  if (!user) return res.status(404).json({ error: 'User not found' });

  const { password: _, ...userWithoutPassword } = user;
  res.json(userWithoutPassword);
});

app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'user-service is healthy' });
});

app.use(errorHandler);

app.listen(port, () => {
  console.log(`User Service running on port ${port}`);
});
