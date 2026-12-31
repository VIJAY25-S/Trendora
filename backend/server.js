
const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const connectDB = require("./config/db");
const seedCategoriesIfEmpty = require("./config/seedCategories");
const migrateLegacyCategories = require("./config/migrateLegacyCategories");
const deleteConfirmedDemoProducts = require("./config/deleteConfirmedDemoProducts");
const seedProvidedAccessoryImages = require("./config/seedProvidedAccessoryImages");

const productRoutes = require("./routes/productRoutes");
const authRoutes = require("./routes/authRoutes");
const orderRoutes = require("./routes/orderRoutes");
const adminRoutes = require("./routes/adminRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const categoryRoutes = require("./routes/categoryRoutes");

const { bootstrapAdmin } = require("./controllers/authController");

const app = express();

const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(",").map((origin) => origin.trim())
  : true;

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

// API Routes
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/notifications", notificationRoutes);

// API Health Check
app.get("/api", (req, res) => {
  res.json({ message: "Trendora API is running" });
});

// React Frontend
const frontendPath = path.join(__dirname, "../frontend/dist");

app.use(express.static(frontendPath));

app.get(/.*/, (req, res, next) => {
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({ message: "API route not found" });
  }

  res.sendFile(path.join(frontendPath, "index.html"), (error) => {
    if (error) next(error);
  });
});

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    console.error(
      "Trendora startup failed: JWT_SECRET must contain at least 32 characters."
    );
    process.exitCode = 1;
  } else {
    connectDB()
      .then(bootstrapAdmin)
      .then(seedCategoriesIfEmpty)
      .then(migrateLegacyCategories)
      .then(deleteConfirmedDemoProducts)
      .then(seedProvidedAccessoryImages)
      .then(() => {
        app.listen(PORT, "0.0.0.0", () => {
          console.log(`Trendora Server running on port ${PORT}`);
        });
      })
      .catch((error) => {
        console.error("Trendora startup failed:", error.message);
        process.exitCode = 1;
      });
  }
}

module.exports = app;
