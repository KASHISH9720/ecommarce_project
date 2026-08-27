const SwapRequest = require("../models/SwapRequest");
const Product = require("../models/product");
const User = require("../models/User");

// ======================
// Create Swap Request
// ======================
const createSwapRequest = async (req, res) => {
  try {
    const { productId, offeredProductId, message } = req.body;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required",
      });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // User cannot request their own product
    if (product.owner.toString() === req.user.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot request your own product",
      });
    }

    // Check offered product if provided
    if (offeredProductId) {
      const offeredProduct = await Product.findById(offeredProductId);

      if (!offeredProduct) {
        return res.status(404).json({
          success: false,
          message: "Offered product not found",
        });
      }

      if (offeredProduct.owner.toString() !== req.user.toString()) {
        return res.status(403).json({
          success: false,
          message: "You can only offer your own product",
        });
      }
    }

    // Check duplicate pending request
    const existingRequest = await SwapRequest.findOne({
      requester: req.user,
      product: productId,
      status: "pending",
    });

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: "Swap request already sent",
      });
    }

    const swapRequest = await SwapRequest.create({
      requester: req.user,
      owner: product.owner,
      product: productId,
      offeredProduct: offeredProductId || null,
      message: message || "",
    });

    const populatedRequest = await SwapRequest.findById(
      swapRequest._id
    )
      .populate("requester", "name email")
      .populate("owner", "name email")
      .populate("product")
      .populate("offeredProduct");

    res.status(201).json({
      success: true,
      message: "Swap request sent successfully",
      swapRequest: populatedRequest,
    });
  } catch (error) {
    console.log("CREATE SWAP REQUEST ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


// ======================
// Get Received Swap Requests
// ======================
const getReceivedRequests = async (req, res) => {
  try {
    const requests = await SwapRequest.find({
      owner: req.user,
    })
      .populate("requester", "name email")
      .populate("product")
      .populate("offeredProduct")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    console.log("GET RECEIVED REQUESTS ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


// ======================
// Get Sent Swap Requests
// ======================
const getSentRequests = async (req, res) => {
  try {
    const requests = await SwapRequest.find({
      requester: req.user,
    })
      .populate("owner", "name email")
      .populate("product")
      .populate("offeredProduct")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    console.log("GET SENT REQUESTS ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


// ======================
// Accept Swap Request
// ======================
const acceptSwapRequest = async (req, res) => {
  try {
    const { requestId } = req.params;

    const request = await SwapRequest.findById(requestId);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Swap request not found",
      });
    }

    // Only product owner can accept
    if (request.owner.toString() !== req.user.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to accept this request",
      });
    }

    if (request.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: `Request is already ${request.status}`,
      });
    }

    request.status = "accepted";

    await request.save();

    const updatedRequest = await SwapRequest.findById(request._id)
      .populate("requester", "name email")
      .populate("owner", "name email")
      .populate("product")
      .populate("offeredProduct");

    res.status(200).json({
      success: true,
      message: "Swap request accepted",
      swapRequest: updatedRequest,
    });
  } catch (error) {
    console.log("ACCEPT SWAP REQUEST ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


// ======================
// Reject Swap Request
// ======================
const rejectSwapRequest = async (req, res) => {
  try {
    const { requestId } = req.params;

    const request = await SwapRequest.findById(requestId);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Swap request not found",
      });
    }

    // Only product owner can reject
    if (request.owner.toString() !== req.user.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to reject this request",
      });
    }

    if (request.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: `Request is already ${request.status}`,
      });
    }

    request.status = "rejected";

    await request.save();

    res.status(200).json({
      success: true,
      message: "Swap request rejected",
      swapRequest: request,
    });
  } catch (error) {
    console.log("REJECT SWAP REQUEST ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


// ======================
// Cancel Swap Request
// ======================
const cancelSwapRequest = async (req, res) => {
  try {
    const { requestId } = req.params;

    const request = await SwapRequest.findById(requestId);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Swap request not found",
      });
    }

    // Only requester can cancel
    if (request.requester.toString() !== req.user.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to cancel this request",
      });
    }

    if (request.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: `Request is already ${request.status}`,
      });
    }

    request.status = "cancelled";

    await request.save();

    res.status(200).json({
      success: true,
      message: "Swap request cancelled",
      swapRequest: request,
    });
  } catch (error) {
    console.log("CANCEL SWAP REQUEST ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


// ======================
// Complete Swap
// ======================
const completeSwap = async (req, res) => {
  try {
    const { requestId } = req.params;

    const request = await SwapRequest.findById(requestId);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Swap request not found",
      });
    }

    if (
      request.requester.toString() !== req.user.toString() &&
      request.owner.toString() !== req.user.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to complete this swap",
      });
    }

    if (request.status !== "accepted") {
      return res.status(400).json({
        success: false,
        message: "Only accepted swaps can be completed",
      });
    }

    request.status = "completed";

    await request.save();

    res.status(200).json({
      success: true,
      message: "Swap completed successfully",
      swapRequest: request,
    });
  } catch (error) {
    console.log("COMPLETE SWAP ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


module.exports = {
  createSwapRequest,
  getReceivedRequests,
  getSentRequests,
  acceptSwapRequest,
  rejectSwapRequest,
  cancelSwapRequest,
  completeSwap,
};