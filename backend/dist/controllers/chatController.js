"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendMessage = exports.getChats = exports.createChat = void 0;
const Chat_1 = __importDefault(require("../models/Chat"));
const chatService_1 = require("../services/chatService");
const createChat = async (req, res) => {
    try {
        if (!req.userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const { title, documentIds } = req.body;
        const chat = await (0, chatService_1.createChat)(req.userId, title || 'New Chat', documentIds || []);
        return res.status(201).json(chat);
    }
    catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to create chat';
        return res.status(500).json({ error: message });
    }
};
exports.createChat = createChat;
const getChats = async (req, res) => {
    try {
        if (!req.userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const chats = await (0, chatService_1.getUserChats)(req.userId);
        return res.json(chats);
    }
    catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to fetch chats';
        return res.status(500).json({ error: message });
    }
};
exports.getChats = getChats;
const sendMessage = async (req, res) => {
    try {
        if (!req.userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const { chatId } = req.params;
        const { question, documentIds } = req.body;
        if (!question?.trim()) {
            return res.status(400).json({ error: 'Question is required' });
        }
        const chat = await Chat_1.default.findOne({ _id: chatId, userId: req.userId });
        if (!chat) {
            return res.status(404).json({ error: 'Chat not found' });
        }
        const { response, sources } = await (0, chatService_1.generateResponse)(req.userId, question, documentIds);
        chat.messages.push({ role: 'user', content: question.trim(), sources: [] }, { role: 'assistant', content: response, sources });
        const nextDocumentIds = [...(chat.documentIds || []).map(String), ...(documentIds || [])];
        chat.documentIds = Array.from(new Set(nextDocumentIds));
        await chat.save();
        return res.json({ message: { role: 'assistant', content: response, sources } });
    }
    catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to send message';
        return res.status(500).json({ error: message });
    }
};
exports.sendMessage = sendMessage;
