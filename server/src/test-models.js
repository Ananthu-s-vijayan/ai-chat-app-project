import mongoose from "mongoose";

import Conversation from "./models/Conversation.js";
import Message from "./models/Message.js";

const testModels = async () => {
  try {
    const conversation = new Conversation({
      userId: new mongoose.Types.ObjectId(),
    });

    const message = new Message({
      conversationId: new mongoose.Types.ObjectId(),
      role: "user",
      content: "Hello, AI!",
    });

    await conversation.validate();
    await message.validate();

    console.log("Conversation model validation passed");
    console.log("Message model validation passed");
  } catch (error) {
    console.error("Model validation failed:", error.message);
  }
};

testModels();
