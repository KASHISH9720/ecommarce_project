const express = require("express");

const router = express.Router();

const {
  createSwapRequest,
  getReceivedRequests,
  getSentRequests,
  acceptSwapRequest,
  rejectSwapRequest,
  cancelSwapRequest,
  completeSwap,
} = require("../controllers/swapController");

const protect = require("../middleware/auth");

// Create swap request
router.post("/", protect, createSwapRequest);

// Requests received by current user
router.get("/received", protect, getReceivedRequests);

// Requests sent by current user
router.get("/sent", protect, getSentRequests);

// Accept request
router.put("/:requestId/accept", protect, acceptSwapRequest);

// Reject request
router.put("/:requestId/reject", protect, rejectSwapRequest);

// Cancel request
router.put("/:requestId/cancel", protect, cancelSwapRequest);

// Complete swap
router.put("/:requestId/complete", protect, completeSwap);

module.exports = router;