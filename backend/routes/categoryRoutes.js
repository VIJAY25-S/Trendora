const express = require("express");
const multer = require("multer");
const {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getImage,
  uploadImage,
  deleteImage,
} = require("../controllers/categoryController");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();
const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.mimetype)) {
      return callback(new Error("Upload a JPG, PNG, WebP, or AVIF image."));
    }
    return callback(null, true);
  },
});
const parseImageUpload = (req, res, next) => {
  imageUpload.single("image")(req, res, (error) => {
    if (error) {
      const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
      return res.status(status).json({ message: error.message });
    }
    return next();
  });
};

router.get("/", listCategories);
router.get("/images/:id", getImage);
router.post("/images", requireAdmin, parseImageUpload, uploadImage);
router.delete("/images/:id", requireAdmin, deleteImage);
router.post("/", requireAdmin, createCategory);
router.put("/:id", requireAdmin, updateCategory);
router.delete("/:id", requireAdmin, deleteCategory);

module.exports = router;
