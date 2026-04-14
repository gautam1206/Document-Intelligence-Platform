import { create } from 'zustand';
import { chatAPI } from '../lib/api';
import { Chat, Message } from '../types';

interface ChatState {
  chats: Chat[];
  currentChat: Chat | null;
  loading: boolean;
  createChat: (title?: string, documentIds?: string[]) => Promise<Chat>;
  fetchChats: () => Promise<void>;
  sendMessage: (chatId: string, question: string, documentIds?: string[]) => Promise<void>;
  setCurrentChat: (chat: Chat | null) => void;
  addMessage: (chatId: string, message: Message) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  chats: [],
  currentChat: null,
  loading: false,
  createChat: async (title, documentIds) => {
    set({ loading: true });
    try {
      const { data } = await chatAPI.create({ title, documentIds: documentIds || [] });
      set((state) => ({ chats: [data, ...state.chats], currentChat: data }));
      return data;
    } finally {
      set({ loading: false });
    }
  },
  fetchChats: async () => {
    set({ loading: true });
    try {
      const { data } = await chatAPI.list();
      set({ chats: data });
    } finally {
      set({ loading: false });
    }
  },
  sendMessage: async (chatId, question, documentIds) => {
    set({ loading: true });
    try {
      const { data } = await chatAPI.sendMessage(chatId, { question, documentIds });
      get().addMessage(chatId, data.message);
    } finally {
      set({ loading: false });
    }
  },
  setCurrentChat: (chat) => set({ currentChat: chat }),
  addMessage: (chatId, message) =>
    set((state) => {
      const chats = state.chats.map((chat) =>
        chat._id === chatId ? { ...chat, messages: [...chat.messages, message] } : chat
      );

      const currentChat =
        state.currentChat && state.currentChat._id === chatId
          ? { ...state.currentChat, messages: [...state.currentChat.messages, message] }
          : state.currentChat;

      return { chats, currentChat };
    }),
}));