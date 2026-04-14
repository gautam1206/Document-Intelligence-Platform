"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteDocument = exports.getDocument = exports.getDocuments = exports.uploadDocument = exports.upload = void 0;
const path_1 = __importDefault(require("path"));
const promises_1 = __importDefault(require("fs/promises"));
const multer_1 = __importDefault(require("multer"));
const uuid_1 = require("uuid");
const Document_1 = __importDefault(require("../models/Document"));
const processingQueue_1 = require("../queue/processingQueue");
const uploadsDir = path_1.default.resolve(process.cwd(), 'uploads');
const storage = multer_1.default.diskStorage({
    destination: async (_req, _file, cb) => {
        await promises_1.default.mkdir(uploadsDir, { recursive: true });
        cb(null, uploadsDir);
    },
    filename: (_req, file, cb) => {
        const ext = path_1.default.extname(file.originalname).toLowerCase();
        cb(null, `${(0, uuid_1.v4)()}${ext}`);
    },
});
const allowedMimeTypes = new Set([
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
]);
exports.upload = (0, multer_1.default)({
    storage,
    limits: { fileSize: 50 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        if (!allowedMimeTypes.has(file.mimetype)) {
            return cb(new Error('Unsupported file type. Upload PDF, DOCX, PPT, or PPTX.'));
        }
        return cb(null, true);
    },
});
const uploadDocument = async (req, res) => {
    try {
        if (!req.userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        if (!req.file) {
            return res.status(400).json({ error: 'File is required' });
        }
        const doc = await Document_1.default.create({
            userId: req.userId,
            filename: req.file.filename,
            originalName: req.file.originalname,
            metadata: {
                size: req.file.size,
                mimeType: req.file.mimetype,
            },
            status: 'processing',
        });
        void (0, processingQueue_1.enqueueDocumentProcessing)(doc._id.toString()).catch(async () => {
            await Document_1.default.findByIdAndUpdate(doc._id, { status: 'failed' });
        });
        return res.status(201).json(doc);
    }
    catch (error) {
        const message = error instanceof Error ? error.message : 'Upload failed';
        return res.status(500).json({ error: message });
    }
};
exports.uploadDocument = uploadDocument;
const getDocuments = async (req, res) => {
    try {
        if (!req.userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const docs = await Document_1.default.find({ userId: req.userId }).sort({ updatedAt: -1 });
        return res.json(docs);
    }
    catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to load documents';
        return res.status(500).json({ error: message });
    }
};
exports.getDocuments = getDocuments;
const getDocument = async (req, res) => {
    try {
        if (!req.userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const doc = await Document_1.default.findOne({ _id: req.params.id, userId: req.userId });
        if (!doc) {
            return res.status(404).json({ error: 'Document not found' });
        }
        return res.json(doc);
    }
    catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to load document';
        return res.status(500).json({ error: message });
    }
};
exports.getDocument = getDocument;
const deleteDocument = async (req, res) => {
    try {
        if (!req.userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const doc = await Document_1.default.findOneAndDelete({ _id: req.params.id, userId: req.userId });
        if (!doc) {
            return res.status(404).json({ error: 'Document not found' });
        }
        const filePath = path_1.default.resolve(uploadsDir, doc.filename);
        await promises_1.default.unlink(filePath).catch(() => undefined);
        return res.json({ success: true });
    }
    catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to delete document';
        return res.status(500).json({ error: message });
    }
};
exports.deleteDocument = deleteDocument;
