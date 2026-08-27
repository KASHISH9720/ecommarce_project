const express = require("express");

const router = express.Router();

const {
  createOrder,
  getMyOrders,
  getSingleOrder,
  cancelOrder,
} = require("../controllers/orderController");

const protect = require("../middleware/auth");

router.post("/", protect, createOrder);

router.get("/", protect, getMyOrders);

router.get("/:orderId", protect, getSingleOrder);

router.put("/:orderId/cancel", protect, cancelOrder);

module.exports = router;