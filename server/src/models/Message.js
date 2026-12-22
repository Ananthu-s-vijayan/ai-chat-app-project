import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },

    role: {
      type: String,
      enum: ["user", "assistant"],
      required: true,
    },

    content: {
      type: String,
      required: true,
      trim: true,
    },

    tokenUsage: {
      inputTokens: {
        type: Number,
        min: 0,
      },
      outputTokens: {
        type: Number,
        min: 0,
      },
      totalTokens: {
        type: Number,
        min: 0,
      },
    },

    model: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
);

messageSchema.index({
  conversationId: 1,
  createdAt: 1,
});

const Message = mongoose.model("Message", messageSchema);

export default Message;
