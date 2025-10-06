import Joi from "joi";
import User from "../models/user.model.js";
import AppError from "../utils/AppError.js";
import jwt from "jsonwebtoken";

/**
 * 1️⃣ Validate user registration data using Joi
 */
export const validateRegisterData = (data) => {
  const schema = Joi.object({
    name: Joi.string().min(3).max(100).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
  });

  const { error, value } = schema.validate(data, { abortEarly: false });
  if (error) {
    const fields = {};
    error.details.forEach((detail) => {
      const key = detail.context.key;
      fields[key] = detail.message;
    });
    throw new AppError(
      422,
      "Validation failed.",
      { fields },
      "SHOW_VALIDATION_ERRORS"
    );
  }
  return value;
};

/**
 * 2️⃣ Check if user already exists, then create a new one
 */
export const createUserIfNotExists = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError(
      422,
      "Email already in use.",
      { code: "EMAIL_TAKEN" },
      "SHOW_VALIDATION_ERRORS"
    );
  }

  const newUser = await User.create({ name, email, password });
  return newUser;
};

/**
 * 3️⃣ Sign JWT token for authenticated user
 */
export const generateUserToken = (user) => {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: "1d",
  });
  return token;
};

/**
 * 🚀 Main service — register user
 */
export const registerUser = async (payload) => {
  // Step 1: Validate
  const validData = validateRegisterData(payload);

  // Step 2: Create user
  const user = await createUserIfNotExists(validData);

  // Step 3: Generate token
  const token = generateUserToken(user);

  return {
    user: { id: user._id, name: user.name, email: user.email },
    token,
  };
};
