import mongoose from "mongoose";

import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

// Prepare recent conversation messages for the LLM
export const prepareConversationContext = async (
  userId,
  conversationId,
  limit = 20,
) => {
  // Validate conversation ID
  if (!mongoose.isValidObjectId(conversationId)) {
    const error = new Error("Invalid conversation ID");
    error.statusCode = 400;
    throw error;
  }

  // Verify conversation ownership
  const conversation = await Conversation.findOne({
    _id: conversationId,
    userId,
  });

  if (!conversation) {
    const error = new Error("Conversation not found");
    error.statusCode = 404;
    throw error;
  }

  // Retrieve recent messages
  const recentMessages = await Message.find({
    conversationId,
  })
    .sort({
      createdAt: -1,
      _id: -1,
    })
    .limit(limit)
    .lean();

  // Restore chronological order
  const contextMessages = recentMessages.reverse();

  // Format messages for the LLM
  const context = contextMessages.map((message) => ({
    role: message.role,
    content: message.content,
  }));

  return context;
};
