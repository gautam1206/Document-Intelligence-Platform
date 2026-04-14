import crypto from 'crypto';
import OpenAI from 'openai';

const EMBEDDING_DIM = 384;
const openaiApiKey = process.env.OPENAI_API_KEY?.trim();
const embeddingModel = process.env.EMBEDDING_MODEL || 'text-embedding-3-small';
const openai = openaiApiKey ? new OpenAI({ apiKey: openaiApiKey }) : null;

// Deterministic local embedding so retrieval remains stable without external APIs.
const generateDeterministicEmbedding = (text: string): number[] => {
  const embedding = new Array<number>(EMBEDDING_DIM).fill(0);
  const tokens = text.toLowerCase().split(/\s+/).filter(Boolean);

  for (const token of tokens) {
    const digest = crypto.createHash('sha256').update(token).digest();
    for (let i = 0; i < EMBEDDING_DIM; i++) {
      const byte = digest[i % digest.length];
      embedding[i] += (byte / 255) * 2 - 1;
    }
  }

  const norm = Math.sqrt(embedding.reduce((sum, value) => sum + value * value, 0));
  if (norm === 0) {
    return embedding;
  }

  return embedding.map((value) => value / norm);
};

export const generateEmbedding = async (text: string): Promise<number[]> => {
  if (openai) {
    try {
      const response = await openai.embeddings.create({
        model: embeddingModel,
        input: text,
      });

      return response.data[0].embedding || generateDeterministicEmbedding(text);
    } catch (error) {
      console.warn('OpenAI embedding failed, using deterministic fallback:', error);
    }
  }

  return generateDeterministicEmbedding(text);
};
