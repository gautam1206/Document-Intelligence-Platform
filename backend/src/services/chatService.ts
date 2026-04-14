import { GoogleGenerativeAI } from '@google/generative-ai';
import ChatModel from '../models/Chat';
import { ChatSource } from '../types';
import { retrieveRelevantChunks } from './retrievalService';

const LLM_TIMEOUT_MS = 12000;

const withTimeout = async <T>(promise: Promise<T>, timeoutMs: number): Promise<T> => {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('LLM timeout')), timeoutMs);
    promise
      .then((result) => {
        clearTimeout(timer);
        resolve(result);
      })
      .catch((error) => {
        clearTimeout(timer);
        reject(error);
      });
  });
};

const isSummaryQuestion = (question: string): boolean => {
  return /(summar(y|ize)|explain|overview|brief|key points|main points|what is this document)/i.test(question);
};

const getFallbackAnswer = (question: string, sources: ChatSource[]) => {
  if (sources.length === 0) {
    return "I don't have enough information from your uploaded documents to answer that question.";
  }

  if (isSummaryQuestion(question)) {
    return [
      'Here is a quick explanation of your selected document(s):',
      ...sources.map((source, index) => `${index + 1}. ${source.content}`),
      'If you want, ask: "give me a detailed summary with headings".',
    ].join('\n\n');
  }

  return [
    'Based on your uploaded documents, here is the most relevant information I found:',
    ...sources.map((source, index) => `[Source ${index + 1}] ${source.content}`),
    `Question asked: ${question}`,
  ].join('\n\n');
};

export const generateResponse = async (
  userId: string,
  question: string,
  documentIds?: string[]
): Promise<{ response: string; sources: ChatSource[] }> => {
  const relevantChunks = await retrieveRelevantChunks(userId, question, documentIds, 3);

  const sources: ChatSource[] = relevantChunks.map((chunk) => ({
    content: chunk.content.length > 260 ? `${chunk.content.slice(0, 260)}...` : chunk.content,
    score: Number(chunk.score.toFixed(4)),
    documentId: chunk.metadata.documentId,
  }));

  if (sources.length === 0) {
    return { response: getFallbackAnswer(question, sources), sources };
  }

  const googleApiKey = process.env.GOOGLE_API_KEY;
  if (!googleApiKey) {
    return { response: getFallbackAnswer(question, sources), sources };
  }

  const context = relevantChunks
    .map((chunk, index) => {
      const compact = chunk.content.length > 1200 ? `${chunk.content.slice(0, 1200)}...` : chunk.content;
      return `Source ${index + 1} (score ${chunk.score.toFixed(2)}): ${compact}`;
    })
    .join('\n\n');

  const summaryMode = isSummaryQuestion(question);
  const prompt = summaryMode
    ? `You are a document-grounded assistant.\n\nOnly use the context below.\nIf context is insufficient, clearly say so.\nProvide a structured explanation with these sections:\n1) Overview\n2) Key Points\n3) Important Details\n4) Short Conclusion\nUse short bullets and cite as [Source X].\n\nContext:\n${context}\n\nQuestion: ${question}\n\nAnswer:`
    : `You are a document-grounded assistant.\n\nOnly answer using the provided context.\nIf the context is insufficient, clearly say so.\nKeep response concise and practical.\nInclude citations in [Source X] format.\n\nContext:\n${context}\n\nQuestion: ${question}\n\nAnswer:`;

  const genAI = new GoogleGenerativeAI(googleApiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  let response = '';
  try {
    const result = await withTimeout(model.generateContent(prompt), LLM_TIMEOUT_MS);
    response = (await result.response.text()).trim();
  } catch {
    response = getFallbackAnswer(question, sources);
  }

  return {
    response: response || getFallbackAnswer(question, sources),
    sources,
  };
};

export const createChat = async (userId: string, title: string, documentIds: string[]) => {
  const chat = await ChatModel.create({
    userId,
    title,
    documentIds,
    messages: [],
  });

  return chat;
};

export const getUserChats = async (userId: string) => {
  return ChatModel.find({ userId }).sort({ updatedAt: -1 });
};
