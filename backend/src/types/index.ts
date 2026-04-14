export interface User {
  _id: string;
  email: string;
  password: string;
  name?: string;
}

export interface Document {
  _id: string;
  userId: string;
  filename: string;
  originalName: string;
  content?: string;
  chunks: DocumentChunk[];
  metadata: {
    size: number;
    mimeType: string;
    pageCount?: number;
  };
  status: 'processing' | 'completed' | 'failed';
  createdAt: Date;
  updatedAt: Date;
}

export interface DocumentChunk {
  _id?: string;
  content: string;
  metadata: {
    page?: number;
    chunkIndex: number;
    documentId: string;
  };
  embedding?: number[];
}

export interface RetrievedChunk extends DocumentChunk {
  score: number;
}

export interface ChatSource {
  content: string;
  score: number;
  documentId: string;
}

export interface ChatMessage {
  _id?: string;
  role: 'user' | 'assistant';
  content: string;
  sources: ChatSource[];
  createdAt?: Date;
}

export interface Chat {
  _id: string;
  userId: string;
  title: string;
  messages: ChatMessage[];
  documentIds: string[];
  createdAt?: Date;
  updatedAt?: Date;
}