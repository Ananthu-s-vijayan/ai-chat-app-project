import { z } from "zod";

export const conversationMetadataSchema = z.object({
  topic: z.string().trim().min(2).max(80),

  category: z.enum([
    "programming",
    "technology",
    "education",
    "business",
    "personal",
    "other",
  ]),

  difficulty: z.enum(["beginner", "intermediate", "advanced"]),

  tags: z.array(z.string().trim().min(1).max(30)).min(1).max(5),
});
