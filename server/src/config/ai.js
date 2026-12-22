import { createOpenAI } from "@ai-sdk/openai";

// Create the OpenAI Provider when needed
export const getOpenAIModel = () => {
    const apiKey = process.env.OPENAI_API_KEY;
    const modelId = process.env.OPENAI_MODEL;

    if (!apiKey)  {
        throw new Error("OPENAI_API_KEY is not configured");
    }

    if(!modelId) {
        throw new Error("OPENAI_MODEL is not configured");
    }

    const openai = createOpenAI({apiKey});

    return openai(modelId);
}