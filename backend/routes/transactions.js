import express from "express";
import Transaction from "../models/Transaction.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Create transaction
router.post("/", authMiddleware, async (req, res, next) => {
  try {
    const { amount, type = "debit", description } = req.body;
    if (typeof amount !== "number")
      return res.error(
        422,
        "Invalid amount.",
        { fields: { amount: "number required" } },
        "SHOW_VALIDATION_ERRORS"
      );
    const tx = await Transaction.create({
      user: req.user._id,
      amount,
      type,
      description,
    });
    return res.success(tx, "Transaction created.", 201);
  } catch (err) {
    next(err);
  }
});

// Get paginated transactions
router.get("/", authMiddleware, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 10, 100);
    const skip = (page - 1) * limit;

    const [docs, totalDocs] = await Promise.all([
      Transaction.find({ user: req.user._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Transaction.countDocuments({ user: req.user._id }),
    ]);

    return res.success(
      {
        docs,
        pagination: {
          page,
          limit,
          totalDocs,
          totalPages: Math.ceil(totalDocs / limit),
        },
      },
      "Transactions fetched."
    );
  } catch (err) {
    next(err);
  }
});

// Delete transaction
router.delete("/:id", authMiddleware, async (req, res, next) => {
  try {
    const tx = await Transaction.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!tx)
      return res.error(
        404,
        "Transaction not found.",
        { code: "NOT_FOUND" },
        "SHOW_NOT_FOUND"
      );
    return res.success({ id: tx._id }, "Transaction deleted.");
  } catch (err) {
    next(err);
  }
});

export default router;
