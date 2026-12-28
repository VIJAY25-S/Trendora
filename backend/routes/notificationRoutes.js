const express = require("express");
const { requireAuth, requireAdmin } = require("../middleware/auth");
const {
  getNotifications,
  markRead,
  markAllRead,
  sendOffer,
} = require("../controllers/notificationController");

const router = express.Router();

router.use(requireAuth);
router.get("/", getNotifications);
router.patch("/read-all", markAllRead);
router.patch("/:id/read", markRead);
router.post("/offers", requireAdmin, sendOffer);

module.exports = router;
