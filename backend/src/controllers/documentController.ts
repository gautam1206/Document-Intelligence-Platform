import path from 'path';
import fs from 'fs/promises';
import multer from 'multer';
import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import DocumentModel from '../models/Document';
import { enqueueDocumentProcessing } from '../queue/processingQueue';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

const uploadsDir = path.resolve(process.cwd(), 'uploads');

const storage = multer.diskStorage({
  destination: async (_req, _file, cb) => {
    await fs.mkdir(uploadsDir, { recursive: true });
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${uuidv4()}${ext}`);
  },
});

const allowedMimeTypes = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
]);

export const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      return cb(new Error('Unsupported file type. Upload PDF, DOCX, PPT, or PPTX.'));
    }
    return cb(null, true);
  },
});

export const uploadDocument = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'File is required' });
    }

    const doc = await DocumentModel.create({
      userId: req.userId,
      filename: req.file.filename,
      originalName: req.file.originalname,
      metadata: {
        size: req.file.size,
        mimeType: req.file.mimetype,
      },
      status: 'processing',
    });

    void enqueueDocumentProcessing(doc._id.toString()).catch(async () => {
      await DocumentModel.findByIdAndUpdate(doc._id, { status: 'failed' });
    });

    return res.status(201).json(doc);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Upload failed';
    return res.status(500).json({ error: message });
  }
};

export const getDocuments = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const docs = await DocumentModel.find({ userId: req.userId }).sort({ updatedAt: -1 });
    return res.json(docs);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load documents';
    return res.status(500).json({ error: message });
  }
};

export const getDocument = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const doc = await DocumentModel.findOne({ _id: req.params.id, userId: req.userId });
    if (!doc) {
      return res.status(404).json({ error: 'Document not found' });
    }

    return res.json(doc);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load document';
    return res.status(500).json({ error: message });
  }
};

export const deleteDocument = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const doc = await DocumentModel.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!doc) {
      return res.status(404).json({ error: 'Document not found' });
    }

    const filePath = path.resolve(uploadsDir, doc.filename);
    await fs.unlink(filePath).catch(() => undefined);

    return res.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete document';
    return res.status(500).json({ error: message });
  }
};
