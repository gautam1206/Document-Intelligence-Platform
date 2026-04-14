import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs/promises';
import mongoose from 'mongoose';
import path from 'path';
import authRoutes from './routes/authRoutes';
import chatRoutes from './routes/chatRoutes';
import documentRoutes from './routes/documentRoutes';
import { closeProcessingResources } from './queue/processingQueue';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 5000);
const uploadsDir = path.resolve(process.cwd(), 'uploads');

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(uploadsDir));

app.use('/api/auth', authRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/chats', chatRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

const shutdown = async () => {
  await closeProcessingResources();
  await mongoose.connection.close();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

const startServer = async () => {
  try {
    await fs.mkdir(uploadsDir, { recursive: true });
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/docintelligence');
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Server failed to start:', error);
    process.exit(1);
  }
};

startServer();
