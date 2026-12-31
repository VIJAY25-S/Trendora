const mongoose = require("mongoose");

const subcategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    normalizedName: { type: String, required: true, select: false },
    image: { type: String, default: "" },
  },
  { timestamps: true }
);

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    normalizedName: { type: String, required: true, unique: true, select: false },
    image: { type: String, default: "" },
    subcategories: { type: [subcategorySchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Category", categorySchema);
