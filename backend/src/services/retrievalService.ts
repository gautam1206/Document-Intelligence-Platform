import DocumentModel from '../models/Document';
import { RetrievedChunk } from '../types';
import { cosineSimilarity } from '../utils/helpers';
import { generateEmbedding } from './embeddingService';

export const retrieveRelevantChunks = async (
  userId: string,
  query: string,
  documentIds?: string[],
  topK = 5
): Promise<RetrievedChunk[]> => {
  const queryEmbedding = await generateEmbedding(query);

  const match: Record<string, unknown> = { userId, status: 'completed' };
  if (documentIds && documentIds.length > 0) {
    match._id = { $in: documentIds };
  }

  const documents = await DocumentModel.find(match).lean();
  const scoredChunks: RetrievedChunk[] = [];

  for (const doc of documents) {
    for (const chunk of doc.chunks || []) {
      if (!chunk.embedding || chunk.embedding.length === 0) {
        continue;
      }

      const score = cosineSimilarity(queryEmbedding, chunk.embedding);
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