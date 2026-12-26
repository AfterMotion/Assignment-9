import dotenv from 'dotenv';
dotenv.config();

import { createApp } from './app';
import { prisma } from './lib/prisma';

const PORT = Number(process.env.PORT) || 5000;

const start = async () => {
  try {
    await prisma.$connect();
    const app = createApp();
    app.listen(PORT, () => {
      console.log(`Backtrack API server listening on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

start();
