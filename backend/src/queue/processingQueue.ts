import { Queue, Worker } from 'bullmq';
import IORedis from 'ioredis';
import DocumentModel from '../models/Document';
import { generateEmbedding } from '../services/embeddingService';
import { extractTextFromDocx, extractTextFromPDF, extractTextFromPpt } from '../utils/documentExtractors';
import { chunkText } from '../utils/helpers';

const queueName = 'document-processing';
const queueEnabled = process.env.ENABLE_REDIS_QUEUE === 'true' && !!process.env.REDIS_URL;

let connection: IORedis | null = null;
let documentProcessingQueue: Queue | null = null;
let processingWorker: Worker | null = null;

const processDocument = async (documentId: string) => {
  try {
    const doc = await DocumentModel.findById(documentId);
    if (!doc) {
      throw new Error('Document not found');
    }

    let content = '';
    const lowerName = doc.filename.toLowerCase();

    if (lowerName.endsWith('.pdf')) {
      content = await extractTextFromPDF(doc.filename);
    } else if (lowerName.endsWith('.docx')) {
      content = await extractTextFromDocx(doc.filename);
    } else if (lowerName.endsWith('.ppt') || lowerName.endsWith('.pptx')) {
      content = await extractTextFromPpt(doc.filename);
    }

    doc.content = content;
    const chunks = chunkText(content, 1000, 150);
    const processedChunks = await Promise.all(
      chunks.map(async (chunkContent, index) => ({
        content: chunkContent,
        metadata: {
          chunkIndex: index,
          documentId: doc._id.toString(),
        },
        embedding: await generateEmbedding(chunkContent),
      }))
    );

    doc.set('chunks', processedChunks as never);
    doc.status = 'completed';
    await doc.save();
  } catch (error) {
    const doc = await DocumentModel.findById(documentId);
    if (doc) {
      doc.status = 'failed';
      await doc.save();
    }
    throw error;
  }
};

if (queueEnabled) {
  connection = new IORedis(process.env.REDIS_URL as string, {
    maxRetriesPerRequest: null,
    lazyConnect: true,
  });
  documentProcessingQueue = new Queue(queueName, { connection });
  processingWorker = new Worker(
    queueName,
    async (job) => {
      const { documentId } = job.data as { documentId: string };
      await processDocument(documentId);
    },
    { connection }
  );

  processingWorker.on('failed', (job, error) => {
    if (job) {
      console.error(`Document job ${job.id} failed`, error);
    }
  });
}

export const enqueueDocumentProcessing = async (documentId: string) => {
  if (!queueEnabled || !documentProcessingQueue) {
    await processDocument(documentId);
    return;
  }

  try {
    await documentProcessingQueue.add('process-document', { documentId });
  } catch {
    await processDocument(documentId);
  }
};

export const closeProcessingResources = async () => {
  if (processingWorker) {
    await processingWorker.close();
  }
  if (documentProcessingQueue) {
    await documentProcessingQueue.close();
  }
  if (connection) {
    await connection.quit();
  }
};
