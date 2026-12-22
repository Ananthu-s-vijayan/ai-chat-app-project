import dotenv from "dotenv";
import mongoose from "mongoose";

import connectDB from "./config/db.js";
import { prepareConversationContext } from "./services/contextService.js";

dotenv.config();

const testContext = async () => {
  try {
    await connectDB();

    const conversationId = "6b251230be8f48b2fb2799b9";
    const userId = "650000000000000000000001";

    const context = await prepareConversationContext(
      userId,
      conversationId,
      20,
    );

    console.log("Prepared conversation context:");
    console.log(JSON.stringify(context, null, 2));

    console.log("Total context messages:", context.length);
  } catch (error) {
    console.error("Context test failed:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB disconnected");
  }
};

testContext();
