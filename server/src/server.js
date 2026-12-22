import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import connectDB from "./config/db.js";

import errorHandler from "./middleware/errorHandler.js";

import conversationRoutes from "./routes/conversationRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import { validateAuthConfiguration } from "./services/authService.js";

//Load environment variables
dotenv.config();

//Initialize express application
const app = express();

//Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URI,
  }),
);

app.use(express.json({ limit: "16kb" }));

app.use("/api/auth", authRoutes);

//Conversation API routes
app.use("/api/conversations", conversationRoutes);

//message API routes
app.use("/api/conversations", messageRoutes);

//Health check endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "AI Chat API is running",
  });
});

// Centralized error handling middlewar
app.use(errorHandler);

//Start the application
const startServer = async () => {
  try {
    validateAuthConfiguration();
    // connect to MongoDB before starting the server
    await connectDB();

    const PORT = process.env.PORT || 3000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
