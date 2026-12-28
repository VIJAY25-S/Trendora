const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Notification = require("../models/Notification");

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

const createToken = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

const register = async (req, res) => {
  const { name, email, password } = req.body;
  if (!name?.trim() || !email?.trim() || typeof password !== "string" || password.length < 8) {
    return res.status(400).json({ message: "Enter your name, a valid email, and a password of at least 8 characters." });
  }

  try {
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.exists({ email: normalizedEmail })) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: await bcrypt.hash(password, 12),
    });
    await Notification.create({
      audience: "admin",
      type: "new_customer",
      title: "New Customer Registered",
      message: "A new customer joined Trendora.",
      metadata: { userId: user._id },
    });
    return res.status(201).json({
      token: createToken(user),
      user: publicUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }
    return res.status(500).json({ message: "Unable to create your account right now." });
  }
};

const login = async (req, res) => {
  const email = req.body.email?.trim().toLowerCase();
  const password = req.body.password;
  if (!email || typeof password !== "string") {
    return res.status(400).json({ message: "Email and password are required." });
  }

  try {
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Email or password is incorrect." });
    }
    return res.json({ token: createToken(user), user: publicUser(user) });
  } catch (error) {
    return res.status(500).json({ message: "Unable to log in right now." });
  }
};

const me = (req, res) => res.json({ user: publicUser(req.user) });

const bootstrapAdmin = async () => {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    console.warn("Admin account not bootstrapped: set ADMIN_EMAIL and ADMIN_PASSWORD in backend environment.");
    return;
  }
  if (process.env.ADMIN_PASSWORD.length < 12) {
    throw new Error("ADMIN_PASSWORD must contain at least 12 characters.");
  }

  const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
  const exists = await User.exists({ email });
  if (!exists) {
    await User.create({
      name: "Trendora Admin",
      email,
      password: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12),
      role: "admin",
    });
    console.log("Initial administrator account created.");
  }
};

module.exports = { register, login, me, bootstrapAdmin };
