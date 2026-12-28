const express = require("express");
const { placeOrder, getMyOrders } = require("../controllers/orderController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);
router.get("/mine", getMyOrders);
router.post("/", placeOrder);

module.exports = router;
