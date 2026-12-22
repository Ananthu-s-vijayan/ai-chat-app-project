import mongoose from "mongoose";

import { verifyAccessToken } from "../services/authService.js";

const authMiddleware = (req, res, next) => {
  const authorization = req.get("authorization");
  const match = authorization?.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  try {
    const claims = verifyAccessToken(match[1]);
    if (
      typeof claims.sub !== "string" ||
      !mongoose.isValidObjectId(claims.sub)
    ) {
      throw new Error("Invalid token subject");
    }
    req.userId = claims.sub;
    return next();
  } catch (error) {
    if (error.statusCode === 500) return next(error);
    return res.status(401).json({
      success: false,
      message: "Invalid or expired access token",
    });
  }
};

export default authMiddleware;
