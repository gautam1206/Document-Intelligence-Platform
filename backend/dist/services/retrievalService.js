"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.retrieveRelevantChunks = void 0;
const Document_1 = __importDefault(require("../models/Document"));
const helpers_1 = require("../utils/helpers");
const embeddingService_1 = require("./embeddingService");
const retrieveRelevantChunks = async (userId, query, documentIds, topK = 5) => {
    const queryEmbedding = await (0, embeddingService_1.generateEmbedding)(query);
    const match = { userId, status: 'completed' };
    if (documentIds && documentIds.length > 0) {
        match._id = { $in: documentIds };
    }
    const documents = await Document_1.default.find(match).lean();
    const scoredChunks = [];
    for (const doc of documents) {
        for (const chunk of doc.chunks || []) {
            if (!chunk.embedding || chunk.embedding.length === 0) {
                continue;
            }
            const score = (0, helpers_1.cosineSimilarity)(queryEmbedding, chunk.embedding);
            scoredChunks.push({
                content: chunk.content,
                metadata: {
                    page: chunk.metadata?.page ?? undefined,
                    chunkIndex: chunk.metadata?.chunkIndex ?? 0,
                    documentId: chunk.metadata?.documentId || String(doc._id),
                },
                embedding: chunk.embedding,
                score,
            });
        }
    }
    return scoredChunks
        .filter((chunk) => chunk.score > 0.1)
        .sort((a, b) => b.score - a.score)
        .slice(0, topK);
};
exports.retrieveRelevantChunks = retrieveRelevantChunks;
