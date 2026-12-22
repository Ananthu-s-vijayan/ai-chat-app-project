import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import User from "../models/User.js";

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    const error = new Error("Authentication is not configured");
    error.statusCode = 500;
    throw error;
  }
  return secret;
};

export const validateAuthConfiguration = () => {
  getJwtSecret();
};

const issueToken = (user) =>
  jwt.sign({ sub: user._id.toString() }, getJwtSecret(), {
    algorithm: "HS256",
    expiresIn: process.env.JWT_EXPIRES_IN || "12h",
  });

const publicUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
});

export const registerUser = async ({ name, email, password }) => {
  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const user = await User.create({ name, email, password: passwordHash });
    return { user: publicUser(user), token: issueToken(user) };
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.email) {
      const conflict = new Error("An account with this email already exists");
      conflict.statusCode = 409;
      throw conflict;
    }
    throw error;
  }
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+password");
  const passwordMatches = user
    ? await bcrypt.compare(password, user.password)
    : false;

  if (!passwordMatches) {
    const error = new Error("Email or password is incorrect");
    error.statusCode = 401;
    throw error;
  }

  return { user: publicUser(user), token: issueToken(user) };
};

export const getPublicUserById = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error("User account was not found");
    error.statusCode = 401;
    throw error;
  }
  return publicUser(user);
};

export const verifyAccessToken = (token) =>
  jwt.verify(token, getJwtSecret(), {
    algorithms: ["HS256"],
  });
