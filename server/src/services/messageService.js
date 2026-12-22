import mongoose from "mongoose";

import Message from "../models/Message.js";
import Conversation from "../models/Conversation.js";

// Create a new message
export const createMessage = async (
  userId,
  conversationId,
  role,
  content,
  options = {},
) => {
  if (!mongoose.isValidObjectId(conversationId)) {
    const error = new Error("Invalid conversation ID");
    error.statusCode = 400;
    throw error;
  }

  const session = await mongoose.startSession();

  let createdMessage = null;

  try {
    await session.withTransaction(async () => {
      const conversation = await Conversation.findOne({
        _id: conversationId,
        userId,
      }).session(session);

      if (!conversation) {
        const error = new Error("Conversation not found");
        error.statusCode = 404;
        throw error;
      }

      const message = new Message({
        conversationId,
        role,
        content,
        ...(options.tokenUsage && {
          tokenUsage: options.tokenUsage,
        }),
        ...(options.model && {
          model: options.model,
        }),
      });

      await message.save({ session });

      conversation.updatedAt = new Date();
      await conversation.save({ session });

      createdMessage = message;
    });

    return createdMessage;
  } finally {
    await session.endSession();
  }
};

// Get messages belonging to an owned conversation
export const getConversationMessages = async (userId, conversationId) => {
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

  // Retrieve messages chronologically
  const messages = await Message.find({
    conversationId,
  }).sort({
    createdAt: 1,
    _id: 1,
  });

  return messages;
};
