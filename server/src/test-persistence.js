import dotenv from "dotenv";
import mongoose from "mongoose";

import connectDB from "./config/db.js";
import Conversation from "./models/Conversation.js";
import Message from "./models/Message.js";

dotenv.config();

const testPersistence = async () => {
  try {
    await connectDB();

    const conversation = await Conversation.create({
      userId: new mongoose.Types.ObjectId(),
      title: "Persistence Test",
    });

    console.log("Conversation saved:", conversation._id);

    await Message.create([
      {
        conversationId: conversation._id,
        role: "user",
        content: "Hello AI",
      },
      {
        conversationId: conversation._id,
        role: "assistant",
        content: "Hello! How can I help?",
      },
    ]);
    console.log("Messages saved successfully");

    const messages = await Message.find({
      conversationId: conversation._id,
    }).sort({ createdAt: 1 });

    console.log("Retrieved messages:", messages);

    console.log("Message count:", messages.length);

    await Message.deleteMany({
      conversationId: conversation._id,
    });

    await Conversation.findByIdAndDelete(conversation._id);

    console.log("Test documents cleaned up");
  } catch (error) {
    console.error("Persistence test failed:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB disconnected");
  }
};

testPersistence();
