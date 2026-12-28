const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    audience: {
      type: String,
      enum: ["customer", "admin"],
      required: true,
      index: true,
    },
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    type: {
      type: String,
      enum: [
        "order_confirmed",
        "order_shipped",
        "order_delivered",
        "special_offer",
        "new_order",
        "new_customer",
        "low_stock",
        "order_cancelled",
        "payment_update",
        "order_update",
      ],
      required: true,
    },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    read: { type: Boolean, default: false, index: true },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

notificationSchema.index({ audience: 1, recipient: 1, createdAt: -1 });

module.exports = mongoose.model("Notification", notificationSchema);
