import mongoose from "mongoose";

const txSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  amount: { type: Number, required: true },
  type: { type: String, enum: ["credit", "debit"], default: "debit" },
  description: { type: String },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Transaction", txSchema);
