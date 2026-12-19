const mongoose = require("mongoose");

const priceSnapshotSchema = new mongoose.Schema(
  {
    price: { type: Number, required: true, min: 0 },
    checkedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    asin: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    url: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      default: "",
    },
    currency: {
      type: String,
      default: "INR",
    },
    currentPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    lowestPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    highestPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    targetPrice: {
      type: Number,
      default: null,
      min: 0,
    },
    priceHistory: {
      type: [priceSnapshotSchema],
      default: [],
    },
    lastCheckedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Same user cannot track the same ASIN twice; different users can
productSchema.index({ user: 1, asin: 1 }, { unique: true });

module.exports = mongoose.model("Product", productSchema);