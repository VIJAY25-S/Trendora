const Notification = require("../models/Notification");
const User = require("../models/User");

const getNotifications = async (req, res) => {
  const audience = req.user.role === "admin" ? "admin" : "customer";
  const query = { audience };
  if (audience === "customer") query.recipient = req.user._id;

  const notifications = await Notification.find(query).sort({ createdAt: -1 }).limit(100).lean();
  const unreadCount = await Notification.countDocuments({ ...query, read: false });
  res.json({ notifications, unreadCount });
};

const markRead = async (req, res) => {
  const audience = req.user.role === "admin" ? "admin" : "customer";
  const query = { _id: req.params.id, audience };
  if (audience === "customer") query.recipient = req.user._id;

  const notification = await Notification.findOneAndUpdate(
    query,
    { read: true },
    { new: true }
  );
  if (!notification) return res.status(404).json({ message: "Notification not found." });
  res.json({ notification });
};

const markAllRead = async (req, res) => {
  const audience = req.user.role === "admin" ? "admin" : "customer";
  const query = { audience, read: false };
  if (audience === "customer") query.recipient = req.user._id;
  await Notification.updateMany(query, { $set: { read: true } });
  res.json({ unreadCount: 0 });
};

const sendOffer = async (req, res) => {
  const title = req.body.title?.trim();
  const message = req.body.message?.trim();
  if (!title || !message) {
    return res.status(400).json({ message: "Offer title and message are required." });
  }

  const customers = await User.find({ role: "customer" }).select("_id").lean();
  if (!customers.length) return res.status(201).json({ sentCount: 0, notifications: [] });

  const notifications = await Notification.insertMany(
    customers.map((customer) => ({
      audience: "customer",
      recipient: customer._id,
      type: "special_offer",
      title,
      message,
      read: false,
    }))
  );
  res.status(201).json({ sentCount: notifications.length, notifications });
};

module.exports = { getNotifications, markRead, markAllRead, sendOffer };
