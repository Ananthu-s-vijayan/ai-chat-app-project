import dotenv from "dotenv";
import { extractConversationMetadata } from "./services/metadataService.js";

dotenv.config();

const testMetadata = async () => {
  try {
    const userMessage =
      "I am learning javascript promises and async await." +
      "I understand basic JavaScript but want to learn asynchronous programming.";

    console.log("Extracting conversation metadata...\n");

    const result = await extractConversationMetadata(userMessage);

    console.log("Extracted metadata:");
    console.log(JSON.stringify(result.metadata, null, 2));

    console.log("\nToken usage:");
    console.log(result.usage);
  } catch (error) {
    console.error("Metadata extraction failed:", error.message);
  }
};

testMetadata();
