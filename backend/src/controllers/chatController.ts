import { Response } from 'express';
import ChatModel from '../models/Chat';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { createChat as createChatService, generateResponse, getUserChats } from '../services/chatService';

interface CreateChatBody {
  title?: string;
  documentIds?: string[];
}

interface SendMessageBody {
  question: string;
  documentIds?: string[];
}

export const createChat = async (
  req: AuthenticatedRequest & { body: CreateChatBody },
  res: Response
) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { title, documentIds } = req.body;
    const chat = await createChatService(req.userId, title || 'New Chat', documentIds || []);
    return res.status(201).json(chat);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create chat';
    return res.status(500).json({ error: message });
  }
};

export const getChats = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const chats = await getUserChats(req.userId);
    return res.json(chats);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch chats';
    return res.status(500).json({ error: message });
  }
};

export const sendMessage = async (
  req: AuthenticatedRequest & { params: { chatId: string }; body: SendMessageBody },
  res: Response
) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { chatId } = req.params;
    const { question, documentIds } = req.body;

    if (!question?.trim()) {
      return res.status(400).json({ error: 'Question is required' });
    }

    const chat = await ChatModel.findOne({ _id: chatId, userId: req.userId });
    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }

    const { response, sources } = await generateResponse(req.userId, question, documentIds);

    chat.messages.push(
      { role: 'user', content: question.trim(), sources: [] } as never,
      { role: 'assistant', content: response, sources } as never
    );

    const nextDocumentIds = [...(chat.documentIds || []).map(String), ...(documentIds || [])];
    chat.documentIds = Array.from(new Set(nextDocumentIds)) as never;
    await chat.save();

    return res.json({ message: { role: 'assistant', content: response, sources } });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to send message';
    return res.status(500).json({ error: message });
  }
};