const mongoose = require("mongoose");
const Category = require("../models/Category");
const Product = require("../models/Product");

const normalize = (value) => value.trim().toLocaleLowerCase("en");
const toPublicCategory = (category) => {
  const result = category.toObject ? category.toObject() : category;
  delete result.normalizedName;
  result.subcategories = (result.subcategories || []).map((subcategory) => {
    const item = subcategory.toObject ? subcategory.toObject() : subcategory;
    delete item.normalizedName;
    return item;
  });
  return result;
};

const validateCategoryPayload = (body) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { error: "Category details must be an object." };
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) return { error: "Category name is required." };
  if (name.length > 80) return { error: "Category names must be 80 characters or fewer." };
  const source = body.subcategories === undefined ? [] : body.subcategories;
  if (!Array.isArray(source)) return { error: "Subcategories must be provided as a list." };

  const names = new Set();
  const ids = new Set();
  const subcategories = [];
  for (const item of source) {
    if (!item || typeof item !== "object" || Array.isArray(item)) return { error: "Each subcategory must be an object." };
    const subcategoryName = typeof item.name === "string" ? item.name.trim() : "";
    if (!subcategoryName) return { error: "Every subcategory must have a name." };
    if (subcategoryName.length > 80) return { error: "Subcategory names must be 80 characters or fewer." };
    const normalizedName = normalize(subcategoryName);
    if (names.has(normalizedName)) return { error: `Duplicate subcategory name: ${subcategoryName}.` };
    if (item._id && !mongoose.isValidObjectId(item._id)) return { error: "Invalid subcategory reference." };
    if (item._id && ids.has(String(item._id))) return { error: "A subcategory reference cannot be repeated." };
    names.add(normalizedName);
    if (item._id) ids.add(String(item._id));
    subcategories.push({
      ...(item._id ? { _id: item._id } : {}),
      name: subcategoryName,
      normalizedName,
      image: typeof item.image === "string" ? item.image.trim() : "",
    });
  }
  return {
    value: {
      name,
      normalizedName: normalize(name),
      image: typeof body.image === "string" ? body.image.trim() : "",
      subcategories,
    },
  };
};

const listCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json(categories.map(toPublicCategory));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createCategory = async (req, res) => {
  const validation = validateCategoryPayload(req.body);
  if (validation.error) return res.status(400).json({ message: validation.error });
  if (!validation.value.image || validation.value.subcategories.some((item) => !item.image)) {
    return res.status(400).json({ message: "Every new category and subcategory needs an image." });
  }
  try {
    if (await Category.exists({ normalizedName: validation.value.normalizedName })) {
      return res.status(409).json({ message: "A category with this name already exists." });
    }
    const category = await Category.create(validation.value);
    res.status(201).json({ category: toPublicCategory(category) });
  } catch (error) {
    const status = error.code === 11000
      ? 409
      : error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
    res.status(status).json({
      message: error.code === 11000 ? "A category with this name already exists." : error.message,
    });
  }
};

const updateCategory = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid category reference." });
  }
  const validation = validateCategoryPayload(req.body);
  if (validation.error) return res.status(400).json({ message: validation.error });
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: "Category not found." });
    if (await Category.exists({
      _id: { $ne: category._id },
      normalizedName: validation.value.normalizedName,
    })) {
      return res.status(409).json({ message: "A category with this name already exists." });
    }

    const existingSubcategoryIds = new Set(category.subcategories.map((item) => String(item._id)));
    if (validation.value.subcategories.some((item) => item._id && !existingSubcategoryIds.has(String(item._id)))) {
      return res.status(400).json({ message: "A subcategory reference does not belong to this category." });
    }
    if (validation.value.subcategories.some((item) => !item._id && !item.image)) {
      return res.status(400).json({ message: "Every new subcategory needs an image." });
    }

    const requestedIds = new Set(validation.value.subcategories.filter((item) => item._id).map((item) => String(item._id)));
    const removed = category.subcategories.filter((item) => !requestedIds.has(String(item._id)));
    for (const subcategory of removed) {
      const hasProducts = await Product.exists({
        $or: [
          { subcategoryId: subcategory._id, categoryId: category._id },
          { category: category.name, subcategory: subcategory.name },
        ],
      });
      if (hasProducts) {
        return res.status(409).json({
          message: `Move or remove products in "${subcategory.name}" before deleting this subcategory.`,
        });
      }
    }

    const oldName = category.name;
    const oldSubcategories = new Map(category.subcategories.map((item) => [String(item._id), item.name]));
    category.name = validation.value.name;
    category.normalizedName = validation.value.normalizedName;
    category.image = validation.value.image;
    category.subcategories = validation.value.subcategories;
    await category.save();

    if (oldName !== category.name) {
      await Product.updateMany(
        { $or: [{ categoryId: category._id }, { category: oldName }] },
        { $set: { category: category.name } }
      );
    }
    for (const subcategory of category.subcategories) {
      const previousName = oldSubcategories.get(String(subcategory._id));
      if (previousName && previousName !== subcategory.name) {
        await Product.updateMany(
          {
            $or: [
              { categoryId: category._id, subcategoryId: subcategory._id },
              { category: category.name, subcategory: previousName },
            ],
          },
          { $set: { subcategory: subcategory.name } }
        );
      }
    }
    res.json({ category: toPublicCategory(category) });
  } catch (error) {
    const status = error.code === 11000
      ? 409
      : error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
    res.status(status).json({
      message: error.code === 11000 ? "A category with this name already exists." : error.message,
    });
  }
};

const deleteCategory = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid category reference." });
  }
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: "Category not found." });
    const hasProducts = await Product.exists({
      $or: [{ categoryId: category._id }, { category: category.name }],
    });
    if (hasProducts) {
      return res.status(409).json({ message: "Move or remove products in this category before deleting it." });
    }
    await category.deleteOne();
    res.json({ message: "Category deleted." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getImage = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid image reference." });
  try {
    const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: "trendoraImages" });
    const [file] = await bucket.find({ _id: new mongoose.Types.ObjectId(req.params.id) }).toArray();
    if (!file) return res.status(404).json({ message: "Image not found." });
    res.set("Content-Type", file.metadata?.contentType || "application/octet-stream");
    res.set("Cache-Control", "public, max-age=31536000, immutable");
    bucket.openDownloadStream(file._id).on("error", (error) => {
      if (!res.headersSent) res.status(500).json({ message: error.message });
    }).pipe(res);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const uploadImage = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "Choose an image to upload." });
  try {
    const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: "trendoraImages" });
    const upload = bucket.openUploadStream(req.file.originalname, {
      contentType: req.file.mimetype,
      metadata: { contentType: req.file.mimetype },
    });
    upload.on("error", (error) => {
      if (!res.headersSent) res.status(500).json({ message: error.message });
    });
    upload.on("finish", () => {
      const origin = process.env.API_PUBLIC_URL
        || `${req.get("x-forwarded-proto") || req.protocol}://${req.get("host")}`;
      res.status(201).json({ url: `${origin.replace(/\/+$/, "")}/api/categories/images/${String(upload.id)}` });
    });
    upload.end(req.file.buffer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteImage = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid image reference." });
  const url = `/api/categories/images/${req.params.id}`;
  try {
    const inUse = await Category.exists({
      $or: [{ image: url }, { "subcategories.image": url }],
    });
    if (inUse) return res.status(409).json({ message: "Remove this image from its category before deleting it." });
    const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: "trendoraImages" });
    await bucket.delete(new mongoose.Types.ObjectId(req.params.id));
    res.json({ message: "Image deleted." });
  } catch (error) {
    res.status(error.code === "FileNotFound" ? 404 : 500).json({ message: error.message });
  }
};

module.exports = { listCategories, createCategory, updateCategory, deleteCategory, getImage, uploadImage, deleteImage };
