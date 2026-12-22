import {
  createConversation,
  getUserConversations,
  getConversationById,
  updateConversationTitle,
  deleteConversation,
} from "../services/conversationService.js";

export const createConversationController = async (req, res, next) => {
  try {
    const { title } = req.body;

    const userId = req.userId;

    const conversation = await createConversation(userId, title);

    return res.status(201).json({
      success: true,
      message: "Conversation created successfully",
      data: conversation,
    });
  } catch (error) {
    next(error);
  }
};

//Get user's conversations
export const getUserConversationsController = async (req, res, next) => {
  try {
    const userId = req.userId;

    const conversations = await getUserConversations(userId);

    return res.status(200).json({
      success: true,
      data: conversations,
    });
  } catch (error) {
    next(error);
  }
};

//Get one conversation
export const getConversationByIdController = async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    const userId = req.userId;

    const conversation = await getConversationById(userId, conversationId);

    return res.status(200).json({
      success: true,
      data: conversation,
    });
  } catch (error) {
    next(error);
  }
};

//Rename conversation
export const updateConversationTitleController = async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    const { title } = req.body;
    const userId = req.userId;

    const conversation = await updateConversationTitle(
      userId,
      conversationId,
      title,
    );

    return res.status(200).json({
      success: true,
      message: "Conversation title updated successfully",
      data: conversation,
    });
  } catch (error) {
    next(error);
  }
};

//Delete conversation
export const deleteConversationController = async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    const userId = req.userId;

    await deleteConversation(userId, conversationId);

    return res.status(200).json({
      success: true,
      message: "Conversation deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
