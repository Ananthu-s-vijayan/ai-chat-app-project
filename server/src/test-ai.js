import dotenv from "dotenv";
import { generateText } from "ai";
import { getOpenAIModel } from "./config/ai.js";

dotenv.config();

const testAI = async () => {
    try {
        console.log("Connecting to OpenAI...");

        const { text, usage } = await generateText({
            model: getOpenAIModel(),
            prompt: "Reply with exactly: AI connection successful!",
        });

        console.log("\nAI response:", text);
        console.log("Token usage:", usage);
    } catch (error) {
        console.error("AI connection failed:". error.message);
    }
};

testAI();