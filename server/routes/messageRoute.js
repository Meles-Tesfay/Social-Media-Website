import express from 'express';
import { getChatMessages, getUserRecentMessages, sendMessage, ssecontroller } from '../controllers/messageController.js';
import { upload } from '../configs/multer.js';
import { protect } from '../middlewares/auth.js';

const messageRouter = express.Router();

// SSE endpoint — should be BEFORE protect
messageRouter.get('/stream/:userId', ssecontroller);

// Message routes
messageRouter.post('/send', protect, upload.single('image'), sendMessage);
messageRouter.post('/get', protect, getChatMessages);
messageRouter.get('/recent-messages', protect, getUserRecentMessages);

export default messageRouter;
