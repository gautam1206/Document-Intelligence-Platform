import express from 'express';
import { createChat, getChats, sendMessage } from '../controllers/chatController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = express.Router();

router.use(authMiddleware);
router.post('/', createChat);
router.get('/', getChats);
router.post('/:chatId/message', sendMessage);

export default router;