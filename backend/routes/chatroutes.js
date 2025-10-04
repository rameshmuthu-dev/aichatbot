// routes/chat.routes.js

const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatcontroller');

// POST /api/chat
router.post('/chat', chatController.generateChatResponse);

// GET /api/history
router.get('/history', chatController.getChatHistory);

module.exports = router;