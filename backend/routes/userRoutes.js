const express = require("express");


const {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  addToWishlist,
  getWishlist,
  removeFromWishlist,


} = require("../controllers/userController");

const protect = require("../middleware/auth");

const router = express.Router();

// Test Route
router.get("/test", (req, res) => {
  res.json({
    success: true,
    message: "User Route Working Successfully",
  });
});

// Register
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// Get Profile
router.get("/profile", protect, getUserProfile);

// Update Profile
router.put("/profile", protect, updateUserProfile);

// Change Password
router.put("/change-password", protect, changePassword);

// Forgot Password
router.post("/forgot-password", forgotPassword);

// Reset Password
router.post("/reset-password", resetPassword);

// Wishlist Routes
router.post("/wishlist", protect, addToWishlist);

router.get("/wishlist", protect, getWishlist);

router.delete("/wishlist", protect, removeFromWishlist);

module.exports = router;
