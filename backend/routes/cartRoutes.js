const express = require("express");

const router = express.Router();

const {
  addToCart,
  getCart,
  updateCartQuantity,
  removeFromCart,
  clearCart,
} = require("../controllers/cartController");

const protect = require("../middleware/auth");

router.post("/", protect, addToCart);

router.get("/", protect, getCart);

router.put("/update", protect, updateCartQuantity);

router.delete("/remove", protect, removeFromCart);

router.delete("/clear", protect, clearCart);

module.exports = router;