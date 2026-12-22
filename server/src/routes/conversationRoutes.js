import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";

import {
  createConversationController,
  getUserConversationsController,
  getConversationByIdController,
  updateConversationTitleController,
  deleteConversationController,
} from "../controllers/conversationController.js";

const router = express.Router();

// Every conversation route requires a verified user identity.
router.use(authMiddleware);

//Create a conversation
router.post("/", createConversationController);

//Get all conversations belonging to the development user
router.get("/", getUserConversationsController);

//Get one conversation
router.get("/:conversationId", getConversationByIdController);

//Rename a conversation
router.patch("/:conversationId", updateConversationTitleController);

//Delete a conversation
router.delete("/:conversationId", deleteConversationController);

export default router;
