
const Product = require("../models/Product");
const Notification = require("../models/Notification");

const createLowStockNotification = async (product) => {
  if (product.stock <= 5) {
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
    const product = await Product.create(req.body);
    await createLowStockNotification(product);

    res.status(201).json({
      message: "Product added successfully!",
      product,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getProducts = async (req, res) => {
  try {
    const products = await Product.find({ isVisible: { $ne: false } });

    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      isVisible: { $ne: false },
    });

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
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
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
    res.status(500).json({ message: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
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
