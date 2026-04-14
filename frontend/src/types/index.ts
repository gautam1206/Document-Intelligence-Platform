export interface User {
  id: string;
  email: string;
  name?: string;
}

export interface Document {
  _id: string;
  filename: string;
  originalName: string;
  status: 'processing' | 'completed' | 'failed';
  createdAt: string;
  updatedAt?: string;
  metadata: {
    size: number;
    mimeType: string;
  };
}

export interface Chat {
  _id: string;
  title: string;
  messages: Message[];
  documentIds: string[];
  updatedAt?: string;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  createdAt?: string;
  sources?: Source[];
}

export interface Source {
  content: string;
  score: number;
  documentId: string;
}