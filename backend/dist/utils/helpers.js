"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.cosineSimilarity = exports.generateFileHash = exports.chunkText = void 0;
const crypto_1 = __importDefault(require("crypto"));
const chunkText = (text, chunkSize = 1000, overlap = 200) => {
    const normalized = text.replace(/\s+/g, ' ').trim();
    if (!normalized) {
        return [];
    }
    const chunks = [];
    let start = 0;
    while (start < normalized.length) {
        const end = Math.min(start + chunkSize, normalized.length);
        const chunk = normalized.slice(start, end).trim();
        if (chunk.length > 30) {
            chunks.push(chunk);
        }
        if (end >= normalized.length) {
            break;
        }
        start = Math.max(0, end - overlap);
    }
    return chunks;
};
exports.chunkText = chunkText;
const generateFileHash = (buffer) => {
    return crypto_1.default.createHash('md5').update(buffer).digest('hex');
};
exports.generateFileHash = generateFileHash;
const cosineSimilarity = (vecA, vecB) => {
    const minLength = Math.min(vecA.length, vecB.length);
    if (minLength === 0) {
        return 0;
    }
    let dotProduct = 0;
    let magA = 0;
    let magB = 0;
    for (let i = 0; i < minLength; i++) {
        const a = vecA[i];
        const b = vecB[i];
        dotProduct += a * b;
        magA += a * a;
        magB += b * b;
    }
    if (magA === 0 || magB === 0) {
        return 0;
    }
    return dotProduct / (Math.sqrt(magA) * Math.sqrt(magB));
};
exports.cosineSimilarity = cosineSimilarity;
