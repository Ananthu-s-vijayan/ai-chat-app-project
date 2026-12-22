import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import { authRateLimiter } from "../middleware/rateLimiter.js";
import {
  currentUserController,
  loginController,
  registerController,
} from "../controllers/authController.js";

const router = express.Router();

router.post("/register", authRateLimiter, registerController);
router.post("/login", authRateLimiter, loginController);
router.get("/me", authMiddleware, currentUserController);

export default router;
