
const Product = require("../models/Product");
const Order = require("../models/Order");
const Notification = require("../models/Notification");
const Category = require("../models/Category");
const mongoose = require("mongoose");

const resolveCategory = async (body) => {
  if (!body.categoryId) {
    return {
      category: body.category,
      subcategory: body.subcategory || "",
      categoryId: null,
      subcategoryId: null,
    };
  }
  if (!mongoose.isValidObjectId(body.categoryId)) {
    const error = new Error("Select a valid category.");
    error.status = 400;
    throw error;
  }
  const category = await Category.findById(body.categoryId);
  if (!category) {
    const error = new Error("The selected category no longer exists.");
    error.status = 400;
    throw error;
  }
  const subcategory = body.subcategoryId
    ? category.subcategories.id(body.subcategoryId)
    : null;
  if (body.subcategoryId && !subcategory) {
    const error = new Error("Select a subcategory within the chosen category.");
    error.status = 400;
    throw error;
  }
  return {
    category: category.name,
    subcategory: subcategory?.name || "",
    categoryId: category._id,
    subcategoryId: subcategory?._id || null,
  };
};

const createLowStockNotification = async (product) => {
  if (Number.isFinite(product.stock) && product.stock <= 5) {
    await Notification.create({
      audience: "admin",
      type: "low_stock",
      title: "Low Stock Alert",
      message: `${product.name} is running low on stock (${product.stock} left).`,
      metadata: { productId: product._id, stock: product.stock },
    });
  }
};

const addProduct = async (req, res) => {
  try {
    if (!req.body.categoryId || !req.body.subcategoryId) {
      return res.status(400).json({ message: "Select a main category and subcategory." });
    }
    if (typeof req.body.image !== "string" || !req.body.image.trim()) {
      return res.status(400).json({ message: "Enter a product image URL." });
    }
    const price = Number(req.body.price);
    if (!Number.isFinite(price) || price <= 0) {
      return res.status(400).json({ message: "Enter a product price greater than zero." });
    }
    const stock = Number(req.body.stock);
    if (req.body.stock == null || req.body.stock === "" || !Number.isInteger(stock) || stock < 0) {
      return res.status(400).json({ message: "Enter a valid product stock quantity." });
    }
    const categoryFields = await resolveCategory(req.body);
    const product = await Product.create({ ...req.body, ...categoryFields });
    await createLowStockNotification(product);

    res.status(201).json({
      message: "Product added successfully!",
      product,
    });
  } catch (error) {
    res.status(error.status || (error.name === "ValidationError" ? 400 : 500)).json({ message: error.message });
  }
};

const getProducts = async (req, res) => {
  try {
    const products = await Product.find();

    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    await createLowStockNotification(product);

    res.status(200).json(product);
  } catch (error) {
    res.status(error.name === "CastError" ? 400 : 500).json({ message: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const categoryFields = await resolveCategory(req.body);
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { ...req.body, ...categoryFields },
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json({
      message: "Product updated successfully!",
      product,
    });
  } catch (error) {
    res.status(error.status || (error.name === "ValidationError" || error.name === "CastError" ? 400 : 500)).json({ message: error.message });
  }
};

const deleteProduct = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid product reference." });
  }
  try {
    const hasOrderHistory = await Order.exists({ "items.product": req.params.id });
    if (hasOrderHistory) {
      return res.status(409).json({
        message: "This product has order history and cannot be deleted.",
      });
    }
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json({ message: "Product deleted successfully!" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  addProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};
