const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/product");

// ======================
// Create Order from Cart
// ======================
const createOrder = async (req, res) => {
  try {
    const {
      name,
      phone,
      address,
      city,
      state,
      pincode,
      paymentMethod,
    } = req.body;

    if (
      !name ||
      !phone ||
      !address ||
      !city ||
      !state ||
      !pincode
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all shipping details",
      });
    }

    const cart = await Cart.findOne({
      user: req.user,
    }).populate("items.product");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cart is empty",
      });
    }

    const orderItems = [];
    let totalAmount = 0;

    for (const item of cart.items) {
      if (!item.product) {
        continue;
      }

      orderItems.push({
        product: item.product._id,
        title: item.product.title,
        price: item.product.price,
        quantity: item.quantity,
      });

      totalAmount +=
        item.product.price * item.quantity;
    }

    if (orderItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid products in cart",
      });
    }

    const order = await Order.create({
      user: req.user,
      items: orderItems,
      totalAmount,
      paymentMethod: paymentMethod || "cod",
      paymentStatus:
        paymentMethod === "online"
          ? "pending"
          : "pending",
      shippingAddress: {
        name,
        phone,
        address,
        city,
        state,
        pincode,
      },
    });

    cart.items = [];
    await cart.save();

    const populatedOrder = await Order.findById(
      order._id
    )
      .populate("user", "name email")
      .populate("items.product");

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order: populatedOrder,
    });
  } catch (error) {
    console.log("CREATE ORDER ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// ======================
// Get My Orders
// ======================
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user,
    })
      .populate("items.product")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.log("GET ORDERS ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// ======================
// Get Single Order
// ======================
const getSingleOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId)
      .populate("user", "name email")
      .populate("items.product");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.user._id.toString() !== req.user.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view this order",
      });
    }

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.log("GET SINGLE ORDER ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// ======================
// Cancel Order
// ======================
const cancelOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.user.toString() !== req.user.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to cancel this order",
      });
    }

    if (
      order.status === "delivered" ||
      order.status === "cancelled"
    ) {
      return res.status(400).json({
        success: false,
        message: "Order cannot be cancelled",
      });
    }

    order.status = "cancelled";

    await order.save();

    res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      order,
    });
  } catch (error) {
    console.log("CANCEL ORDER ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getSingleOrder,
  cancelOrder,
};