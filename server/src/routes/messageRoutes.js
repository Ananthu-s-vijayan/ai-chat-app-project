import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";

import {
  createMessageController,
  getConversationMessagesController,
} from "../controllers/messageController.js";

const router = express.Router();

// Every message route requires a verified user identity.
router.use(authMiddleware);

//Create a message in a conversation
router.post("/:conversationId/messages", createMessageController);

//Retrive conversation messages
router.get("/:conversationId/messages", getConversationMessagesController);

export default router;
