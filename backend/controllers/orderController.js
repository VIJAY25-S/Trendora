const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const Notification = require("../models/Notification");

const placeOrder = async (req, res) => {
  const { items, shipping, paymentMethod = "COD", paymentReference = "" } = req.body;
  if (
    !Array.isArray(items) ||
    !items.length ||
    !shipping?.name?.trim() ||
    !/^\d{10}$/.test(shipping.phone || "") ||
    !shipping?.address?.trim() ||
    !shipping?.city?.trim()
  ) {
    return res.status(400).json({ message: "Add items and complete all delivery details with a 10-digit phone number." });
  }

  const quantities = new Map();
  if (!["COD", "UPI"].includes(paymentMethod)) {
    return res.status(400).json({ message: "Choose a valid payment method." });
  }
  if (paymentMethod === "UPI" && !paymentReference.trim()) {
    return res.status(400).json({ message: "Enter the UPI transaction reference after payment." });
  }
  for (const item of items) {
    if (!mongoose.isValidObjectId(item.product) || !Number.isInteger(item.quantity) || item.quantity < 1) {
      return res.status(400).json({ message: "The cart contains an invalid product or quantity." });
    }
    quantities.set(item.product, (quantities.get(item.product) || 0) + item.quantity);
  }

  const reserved = [];
  try {
    const products = await Product.find({ _id: { $in: [...quantities.keys()] } });
    if (products.length !== quantities.size) {
      return res.status(400).json({ message: "One or more cart products are no longer available." });
    }
    if (products.some((product) => (
      !Number.isFinite(product.price)
      || product.price <= 0
      || !Number.isInteger(product.stock)
      || product.stock < 1
    ))) {
      return res.status(409).json({ message: "One or more products do not have a confirmed price and available stock yet." });
    }

    for (const product of products) {
      const quantity = quantities.get(String(product._id));
      const updated = await Product.findOneAndUpdate(
        { _id: product._id, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { new: true }
      );
      if (!updated) {
        throw Object.assign(new Error(`${product.name} does not have enough stock.`), { statusCode: 409 });
      }
      reserved.push({ id: product._id, quantity });
    }

    const orderItems = products.map((product) => ({
      product: product._id,
      name: product.name,
      image: product.image,
      price: product.price,
      quantity: quantities.get(String(product._id)),
    }));
    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      total: orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
      shipping: {
        name: shipping.name.trim(),
        phone: shipping.phone,
        address: shipping.address.trim(),
        city: shipping.city.trim(),
      },
      paymentMethod,
      paymentReference: paymentReference.trim(),
      paymentStatus: "Pending",
    });
    await Promise.all([
      Notification.create({
        audience: "customer",
        recipient: req.user._id,
        type: "order_confirmed",
        title: "Order Confirmed",
        message: "Your order has been confirmed.",
        metadata: { orderId: order._id },
      }),
      Notification.create({
        audience: "admin",
        type: "new_order",
        title: "New Order Received",
        message: "A customer has placed a new order.",
        metadata: { orderId: order._id },
      }),
    ]);
    return res.status(201).json({ order });
  } catch (error) {
    await Promise.all(
      reserved.map(({ id, quantity }) => Product.updateOne({ _id: id }, { $inc: { stock: quantity } }))
    );
    return res.status(error.statusCode || 500).json({
      message: error.statusCode ? error.message : "Unable to place your order right now.",
    });
  }
};

const getMyOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
};

module.exports = { placeOrder, getMyOrders };
