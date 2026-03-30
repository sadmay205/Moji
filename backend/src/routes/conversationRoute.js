import express from 'express';
import { checkFriendship } from '../middlewares/friendMiddleware.js';
import { createConversation, getConversation, getMessages, markAsSeen } from '../controllers/conversationController.js';

const router = express.Router();

router.post('/', checkFriendship, createConversation);

router.get('/', getConversation);

router.get('/:conversationId/messages', getMessages);

router.patch('/:conversationId/seen', markAsSeen);

export default router;