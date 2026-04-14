import { create } from 'zustand';
import { documentAPI } from '../lib/api';
import { Document } from '../types';

interface DocumentsState {
  documents: Document[];
  loading: boolean;
  uploadDocument: (file: File) => Promise<void>;
  fetchDocuments: () => Promise<void>;
  deleteDocument: (id: string) => Promise<void>;
}

export const useDocumentsStore = create<DocumentsState>((set, get) => ({
  documents: [],
  loading: false,
  uploadDocument: async (file) => {
    set({ loading: true });
    try {
      await documentAPI.upload(file);
      get().fetchDocuments();
    } finally {
      set({ loading: false });
    }
  },
  fetchDocuments: async () => {
    set({ loading: true });
    try {
      const { data } = await documentAPI.list();
      set({ documents: data });
    } finally {
      set({ loading: false });
    }
  },
  deleteDocument: async (id) => {
    await documentAPI.delete(id);
    set((state) => ({
      documents: state.documents.filter((doc) => doc._id !== id),
    }));
  },
}));