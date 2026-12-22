
import mongoose from "mongoose";

// Metadata schema for conversation classification
const conversationMetadataSchema = new mongoose.Schema(
  {
    topic: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },

    category: {
      type: String,
      enum: [
        "programming",
        "technology",
        "education",
        "business",
        "personal",
        "other",
      ],
      required: true,
    },

    difficulty: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      required: true,
    },

    tags: {
      type: [
        {
          type: String,
          trim: true,
          minlength: 1,
          maxlength: 30,
        },
      ],
      required: true,
      validate: {
        validator: (tags) => tags.length >= 1 && tags.length <= 5,
        message: "Metadata must contain between 1 and 5 tags",
      },
    },
  },
  {
    _id: false,
  },
);

const conversationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      trim: true,
      default: "New Chat",
    },

    metadata: {
      type: conversationMetadataSchema,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

const Conversation = mongoose.model("Conversation", conversationSchema);

export default Conversation;
