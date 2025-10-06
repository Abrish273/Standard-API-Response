import express from "express";
import User from "../models/User.js";
import jwt from "jsonwebtoken";

const router = express.Router();

const signToken = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!email || !password || !name)
      return res.error(
        422,
        "Validation failed.",
        {
          fields: {
            email: !email && "required",
            password: !password && "required",
            name: !name && "required",
          },
        },
        "SHOW_VALIDATION_ERRORS"
      );

    const exists = await User.findOne({ email });
    if (exists)
      return res.error(
        422,
        "Email already in use.",
        { code: "EMAIL_TAKEN" },
        "SHOW_VALIDATION_ERRORS"
      );

    const user = await User.create({ name, email, password });
    const token = signToken(user);
    return res.success(
      { user: { id: user._id, name: user.name, email: user.email }, token },
      "User created.",
      201
    );
  } catch (err) {
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.error(
        422,
        "Missing credentials.",
        null,
        "SHOW_VALIDATION_ERRORS"
      );

    const user = await User.findOne({ email });
    if (!user)
      return res.error(
        401,
        "Invalid credentials.",
        { code: "INVALID_CREDENTIALS" },
        "LOGOUT"
      );

    const ok = await user.comparePassword(password);
    if (!ok)
      return res.error(
        401,
        "Invalid credentials.",
        { code: "INVALID_CREDENTIALS" },
        "LOGOUT"
      );

    const token = signToken(user);
    return res.success(
      { user: { id: user._id, name: user.name, email: user.email }, token },
      "Logged in."
    );
  } catch (err) {
    next(err);
  }
});

router.get("/me", async (req, res, next) => {
  try {
    const auth = req.headers.authorization;
    if (!auth) return res.error(401, "No token.", null, "LOGOUT");
    const token = auth.split(" ")[1];
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id).select("-password");
    if (!user) return res.error(401, "Invalid token.", null, "LOGOUT");
    return res.success(user, "User retrieved.");
  } catch (err) {
    return res.error(
      401,
      "Authentication failed.",
      { details: err.message },
      "LOGOUT"
    );
  }
});

export default router;
