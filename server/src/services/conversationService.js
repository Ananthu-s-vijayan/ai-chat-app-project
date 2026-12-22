import mongoose from "mongoose";

import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

//Create a new conversation
export const createConversation = async (userId, title) => {
  if (title !== undefined && typeof title !== "string") {
    const error = new Error("Conversation title must be a string");
    error.statusCode = 400;
    throw error;
  }

  const conversationTitle = title?.trim() || "New Chat";

  const conversation = await Conversation.create({
    userId,
    title: conversationTitle,
  });

  return conversation;
};

//Get all conversations belonging to a user
export const getUserConversations = async (userId) => {
  const conversations = await Conversation.find({
    userId,
  }).sort({
    updatedAt: -1,
  });

  return conversations;
};

//Validate conversation ID
const validateConversationId = (conversationId) => {
  if (!mongoose.isValidObjectId(conversationId)) {
    const error = new Error("Invalid conversation ID");
    error.statusCode = 400;
    throw error;
  }
};

//Get one conversation belonging to a user
export const getConversationById = async (userId, conversationId) => {
  validateConversationId(conversationId);

  const conversation = await Conversation.findOne({
    _id: conversationId,
    userId,
  });

  if (!conversation) {
    const error = new Error("Conversation not found");
    error.statusCode = 404;
    throw error;
  }

  return conversation;
};

//Update conversation title
export const updateConversationTitle = async (
  userId,
  conversationId,
  title,
) => {
  validateConversationId(conversationId);

  if (typeof title !== "string" || !title.trim()) {
    const error = new Error("Conversation title is required");
    error.statusCode = 400;
    throw error;
  }

  const conversation = await Conversation.findOneAndUpdate(
    {
      _id: conversationId,
      userId,
    },
    {
      title: title.trim(),
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!conversation) {
    const error = new Error("Conversation not found");
    error.statusCode = 404;
    throw error;
  }
  return conversation;
};

//Update conversation metadata
export const updateConversationMetadata = async (
  userId,
  conversationId,
  metadata,
) => {
  validateConversationId(conversationId);

  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) {
    const error = new Error("Valid conversation metadata is required");
    error.statusCode = 400;
    throw error;
  }

  const conversation = await Conversation.findOneAndUpdate(
    {
      _id: conversationId,
      userId,
    },
    {
      metadata,
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!conversation) {
    const error = new Error("Conversation not found");
    error.statusCode = 404;
    throw error;
  }
  return conversation;
};

// Delete conversation and its messages using a transaction
export const deleteConversation = async (userId, conversationId) => {
  validateConversationId(conversationId);

  // Start a MongoDB session
  const session = await mongoose.startSession();

  let deletedConversation = null;

  try {
    await session.withTransaction(async () => {
      // Verify conversation ownership
      const conversation = await Conversation.findOne({
        _id: conversationId,
        userId,
      }).session(session);

      if (!conversation) {
        const error = new Error("Conversation not found");
        error.statusCode = 404;
        throw error;
      }

      // Delete associated messages
      await Message.deleteMany({ conversationId }, { session });

      // Delete the conversation
      await Conversation.deleteOne(
        {
          _id: conversationId,
          userId,
        },
        { session },
      );

      deletedConversation = conversation;
    });

    return deletedConversation;
  } finally {
    // Always close the session
    await session.endSession();
  }
};

// Update the title only if it still has its default value.
// This protects manually renamed conversations.
export const updateConversationTitleIfDefault = async (
  userId,
  conversationId,
  title,
) => {
  validateConversationId(conversationId);

  if (typeof title !== "string" || !title.trim()) {
    return null;
  }

  return Conversation.findOneAndUpdate(
    {
      _id: conversationId,
      userId,
      title: {
        $in: ["New Chat", "New Conversation", "New conversation"],
      },
    },
    {
      title: title.trim().slice(0, 60),
    },
    {
      new: true,
      runValidators: true,
    },
  );
};
