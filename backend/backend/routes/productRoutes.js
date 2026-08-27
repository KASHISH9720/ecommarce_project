const express = require("express");

const router = express.Router();

// Controllers
const {
  createProduct,
  getAllProducts,
  searchProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getMyProducts,
  addReview,
} = require("../controllers/productController");

// Middleware
const protect = require("../middleware/auth");
const upload = require("../middleware/uploadMiddleware");


// ======================
// Create Product
// ======================
router.post(
  "/",
  protect,
  upload.single("image"),
  createProduct
);


// ======================
// Get All Products
// ======================
router.get(
  "/",
  getAllProducts
);


// ======================
// Search Products
// ======================
router.get(
  "/search",
  searchProducts
);


// ======================
// Get My Products
// ======================
router.get(
  "/my-products",
  protect,
  getMyProducts
);


// ======================
// Get Single Product
// ======================
router.get(
  "/:id",
  getProductById
);


// ======================
// Update Product
// ======================
router.put(
  "/:id",
  protect,
  upload.single("image"),
  updateProduct
);


// ======================
// Delete Product
// ======================
router.delete(
  "/:id",
  protect,
  deleteProduct
);


// ======================
// Add Product Review
// ======================
router.post(
  "/:id/reviews",
  protect,
  addReview
);


module.exports = router;
