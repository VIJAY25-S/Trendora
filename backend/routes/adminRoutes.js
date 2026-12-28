const express = require("express");
const { getStats, getCustomers, getOrders, updateOrderStatus } = require("../controllers/adminController");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();
router.use(requireAdmin);
router.get("/stats", getStats);
router.get("/customers", getCustomers);
router.get("/orders", getOrders);
router.patch("/orders/:id", updateOrderStatus);

module.exports = router;
