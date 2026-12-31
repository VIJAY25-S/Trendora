const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");
const Notification = require("../models/Notification");

const getStats = async (req, res) => {
  const statuses = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];
  const [products, orders, customers, revenue, statusCounts, recentOrders, lowStockProducts, recentProducts, categories] = await Promise.all([
    Product.countDocuments(),
    Order.countDocuments(),
    User.countDocuments({ role: "customer" }),
    Order.aggregate([
      { $match: { status: { $ne: "Cancelled" } } },
      { $group: { _id: null, total: { $sum: "$total" } } },
    ]),
    Order.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Order.find()
      .select("total status createdAt user")
      .populate("user", "name")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    Product.find({ stock: { $type: "number", $lte: 5 } })
      .select("name category stock")
      .sort({ stock: 1, name: 1 })
      .limit(5)
      .lean(),
    Product.find()
      .select("name category price stock image")
      .sort({ createdAt: -1 })
      .limit(4)
      .lean(),
    Product.aggregate([
      { $group: { _id: "$category", productCount: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
  ]);
  const countByStatus = new Map(statusCounts.map((entry) => [entry._id, entry.count]));
  res.json({
    products,
    orders,
    customers,
    revenue: revenue[0]?.total || 0,
    statusCounts: statuses.map((status) => ({
      status,
      count: countByStatus.get(status) || 0,
    })),
    recentOrders,
    lowStockProducts,
    recentProducts,
    categories: categories.map((category) => ({
      name: category._id,
      productCount: category.productCount,
    })),
  });
};

const getCustomers = async (req, res) => {
  const customers = await User.find({ role: "customer" }).select("name email createdAt").sort({ createdAt: -1 }).lean();
  const counts = await Order.aggregate([
    { $group: { _id: "$user", count: { $sum: 1 } } },
  ]);
  const countByUser = new Map(counts.map((entry) => [String(entry._id), entry.count]));
  res.json(customers.map((customer) => ({
    ...customer,
    orderCount: countByUser.get(String(customer._id)) || 0,
  })));
};

const getOrders = async (req, res) => {
  const orders = await Order.find().populate("user", "name email").sort({ createdAt: -1 });
  res.json(orders);
};

const updateOrderStatus = async (req, res) => {
  const allowedStatuses = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];
  const allowedPaymentStatuses = ["Pending", "Paid", "Refunded"];
  if (!allowedStatuses.includes(req.body.status)) {
    return res.status(400).json({ message: "Invalid order status." });
  }
  if (req.body.paymentStatus && !allowedPaymentStatuses.includes(req.body.paymentStatus)) {
    return res.status(400).json({ message: "Invalid payment status." });
  }
  const existing = await Order.findById(req.params.id);
  if (!existing) {
    return res.status(404).json({ message: "Order not found." });
  }
  const oldStatus = existing.status;
  const oldPaymentStatus = existing.paymentStatus || "Pending";
  const order = await Order.findByIdAndUpdate(
    req.params.id,
    {
      status: req.body.status,
      paymentStatus: req.body.paymentStatus || oldPaymentStatus,
    },
    { new: true, runValidators: true }
  );
  const statusChanged = oldStatus !== order.status;
  const paymentChanged = oldPaymentStatus !== order.paymentStatus;

  if (statusChanged) {
    let title = "Order Update";
    let message = `Your order status changed to ${order.status}.`;
    let type = "order_update";
    if (order.status === "Shipped") {
      title = "Order Shipped";
      message = "Your order is on the way.";
      type = "order_shipped";
    } else if (order.status === "Delivered") {
      title = "Order Delivered";
      message = "Your order has been delivered.";
      type = "order_delivered";
    } else if (order.status === "Cancelled") {
      title = "Order Cancelled";
      message = "Your order was cancelled.";
      type = "order_cancelled";
    }

    await Notification.create({
      audience: "customer",
      recipient: order.user,
      type,
      title,
      message,
      metadata: { orderId: order._id, status: order.status },
    });

    if (order.status === "Cancelled") {
      await Notification.create({
        audience: "admin",
        type: "order_cancelled",
        title: "Order Cancelled",
        message: "A customer cancelled an order.",
        metadata: { orderId: order._id },
      });
    }
  }

  if (paymentChanged) {
    await Promise.all([
      Notification.create({
        audience: "customer",
        recipient: order.user,
        type: "payment_update",
        title: "Payment Update",
        message: `The payment status for your order changed to ${order.paymentStatus}.`,
        metadata: { orderId: order._id, paymentStatus: order.paymentStatus },
      }),
      Notification.create({
        audience: "admin",
        type: "payment_update",
        title: "Payment Update",
        message: `An order payment status changed to ${order.paymentStatus}.`,
        metadata: { orderId: order._id, paymentStatus: order.paymentStatus },
      }),
    ]);
  }
  return res.json({ order });
};

module.exports = { getStats, getCustomers, getOrders, updateOrderStatus };
