import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import txRoutes from "./routes/transactions.js";
import { responseHandler } from "./middlewares/responseHandler.js";
import { globalErrorHandler } from "./middlewares/globalErrorHandler.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(responseHandler);

app.use("/api/auth", authRoutes);
app.use("/api/transactions", txRoutes);

app.use(globalErrorHandler);

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connected");
    app.listen(PORT, () => console.log(`🚀 Server running on ${PORT}`));
  })
  .catch((err) => console.error("MongoDB connection error:", err));
