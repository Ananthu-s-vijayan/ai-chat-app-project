import { loginSchema, registerSchema } from "../schemas/authSchema.js";
import {
  getPublicUserById,
  loginUser,
  registerUser,
} from "../services/authService.js";

const validateBody = (schema, body, res) => {
  const result = schema.safeParse(body);
  if (!result.success) {
    res.status(400).json({
      success: false,
      message: "Invalid request data",
      errors: result.error.issues.map(({ path, message }) => ({
        field: path.join("."),
        message,
      })),
    });
    return null;
  }
  return result.data;
};

export const registerController = async (req, res, next) => {
  const input = validateBody(registerSchema, req.body, res);
  if (!input) return;
  try {
    const data = await registerUser(input);
    return res.status(201).json({ success: true, data });
  } catch (error) {
    return next(error);
  }
};

export const loginController = async (req, res, next) => {
  const input = validateBody(loginSchema, req.body, res);
  if (!input) return;
  try {
    const data = await loginUser(input);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return next(error);
  }
};

export const currentUserController = async (req, res, next) => {
  try {
    const user = await getPublicUserById(req.userId);
    return res.status(200).json({ success: true, data: { user } });
  } catch (error) {
    return next(error);
  }
};
