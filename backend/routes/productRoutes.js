
const express = require("express");
const router = express.Router();

const {
  addProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");
const { requireAdmin } = require("../middleware/auth");

router.get("/", getProducts);
router.get("/:id", getProductById);
router.post("/", requireAdmin, addProduct);
router.put("/:id", requireAdmin, updateProduct);
router.delete("/:id", requireAdmin, deleteProduct);

module.exports = router;
