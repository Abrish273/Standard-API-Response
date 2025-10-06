import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const authMiddleware = async (req, res, next) => {
  try {
    const auth = req.headers.authorization;
    if (!auth)
      return res.error(
        401,
        "Authentication required.",
        { code: "NO_TOKEN" },
        "LOGOUT"
      );

    const token = auth.split(" ")[1];
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id).select("-password");
    if (!user)
      return res.error(
        401,
        "Invalid token.",
        { code: "INVALID_TOKEN" },
        "LOGOUT"
      );

    req.user = user;
    next();
  } catch (err) {
    return res.error(
      401,
      "Authentication failed.",
      { details: err.message },
      "LOGOUT"
    );
  }
};
