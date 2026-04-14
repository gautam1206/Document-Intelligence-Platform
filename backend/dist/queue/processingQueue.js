"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.closeProcessingResources = exports.enqueueDocumentProcessing = void 0;
const bullmq_1 = require("bullmq");
const ioredis_1 = __importDefault(require("ioredis"));
const Document_1 = __importDefault(require("../models/Document"));
const embeddingService_1 = require("../services/embeddingService");
const documentExtractors_1 = require("../utils/documentExtractors");
const helpers_1 = require("../utils/helpers");
const queueName = 'document-processing';
const queueEnabled = process.env.ENABLE_REDIS_QUEUE === 'true' && !!process.env.REDIS_URL;
let connection = null;
let documentProcessingQueue = null;
let processingWorker = null;
const processDocument = async (documentId) => {
    try {
        const doc = await Document_1.default.findById(documentId);
        if (!doc) {
            throw new Error('Document not found');
        }
        let content = '';
        const lowerName = doc.filename.toLowerCase();
        if (lowerName.endsWith('.pdf')) {
            content = await (0, documentExtractors_1.extractTextFromPDF)(doc.filename);
        }
        else if (lowerName.endsWith('.docx')) {
            content = await (0, documentExtractors_1.extractTextFromDocx)(doc.filename);
        }
        else if (lowerName.endsWith('.ppt') || lowerName.endsWith('.pptx')) {
            content = await (0, documentExtractors_1.extractTextFromPpt)(doc.filename);
        }
        doc.content = content;
        const chunks = (0, helpers_1.chunkText)(content, 1000, 150);
        const processedChunks = await Promise.all(chunks.map(async (chunkContent, index) => ({
            content: chunkContent,
            metadata: {
                chunkIndex: index,
                documentId: doc._id.toString(),
            },
            embedding: await (0, embeddingService_1.generateEmbedding)(chunkContent),
        })));
        doc.set('chunks', processedChunks);
        doc.status = 'completed';
        await doc.save();
    }
    catch (error) {
        const doc = await Document_1.default.findById(documentId);
        if (doc) {
            doc.status = 'failed';
            await doc.save();
        }
        throw error;
    }
};
if (queueEnabled) {
    connection = new ioredis_1.default(process.env.REDIS_URL, {
        maxRetriesPerRequest: null,
        lazyConnect: true,
    });
    documentProcessingQueue = new bullmq_1.Queue(queueName, { connection });
    processingWorker = new bullmq_1.Worker(queueName, async (job) => {
        const { documentId } = job.data;
        await processDocument(documentId);
    }, { connection });
    processingWorker.on('failed', (job, error) => {
        if (job) {
            console.error(`Document job ${job.id} failed`, error);
        }
    });
}
const enqueueDocumentProcessing = async (documentId) => {
    if (!queueEnabled || !documentProcessingQueue) {
        await processDocument(documentId);
        return;
    }
    try {
        await documentProcessingQueue.add('process-document', { documentId });
    }
    catch {
        await processDocument(documentId);
    }
};
exports.enqueueDocumentProcessing = enqueueDocumentProcessing;
const closeProcessingResources = async () => {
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
exports.closeProcessingResources = closeProcessingResources;
