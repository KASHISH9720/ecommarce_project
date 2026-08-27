const Product = require("../models/product");

// ==========================
// CREATE PRODUCT
// ==========================

const createProduct = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      size,
      condition,
      price,
    } = req.body;

    if (
      !title ||
      !description ||
      !category ||
      !size ||
      !condition ||
      price === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    const image = req.file
      ? `/uploads/${req.file.filename}`
      : (req.body.image || "");

    const product = await Product.create({
      title,
      description,
      category,
      size,
      condition,
      price,
      image,
      owner: req.user,
    });

    const populatedProduct =
      await Product.findById(product._id).populate(
        "owner",
        "name email"
      );

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      product: populatedProduct,
    });
  } catch (error) {
    console.error(
      "CREATE PRODUCT ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ==========================
// GET ALL PRODUCTS
// ==========================

const getAllProducts = async (req, res) => {
  try {
    console.log("GET ALL PRODUCTS START");

    const products = await Product.find();

    console.log(
      "PRODUCTS FOUND:",
      products.length
    );

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error(
      "GET ALL PRODUCTS ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ==========================
// SEARCH PRODUCTS
// ==========================

const searchProducts = async (req, res) => {
  try {
    const { q } = req.query;

    const filter = q
      ? {
          $or: [
            {
              title: {
                $regex: q,
                $options: "i",
              },
            },
            {
              category: {
                $regex: q,
                $options: "i",
              },
            },
            {
              description: {
                $regex: q,
                $options: "i",
              },
            },
          ],
        }
      : {};

    const products = await Product.find(filter)
      .populate("owner", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error(
      "SEARCH PRODUCTS ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ==========================
// GET SINGLE PRODUCT
// ==========================

const getProductById = async (req, res) => {
  try {
    const product =
      await Product.findById(req.params.id).populate(
        "owner",
        "name email"
      );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error(
      "GET PRODUCT ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ==========================
// GET MY PRODUCTS
// ==========================

const getMyProducts = async (req, res) => {
  try {
    const products = await Product.find({
      owner: req.user,
    }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error(
      "GET MY PRODUCTS ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ==========================
// UPDATE PRODUCT
// ==========================

const updateProduct = async (req, res) => {
  try {
    const product =
      await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    if (
      product.owner.toString() !==
      req.user.toString()
    ) {
      return res.status(403).json({
        success: false,
        message:
          "You are not allowed to update this product",
      });
    }

    const {
      title,
      description,
      category,
      size,
      condition,
      price,
    } = req.body;

    if (title !== undefined)
      product.title = title;

    if (description !== undefined)
      product.description = description;

    if (category !== undefined)
      product.category = category;

    if (size !== undefined)
      product.size = size;

    if (condition !== undefined)
      product.condition = condition;

    if (price !== undefined)
      product.price = price;

    if (req.file) {
      product.image =
        `/uploads/${req.file.filename}`;
    } else if (req.body.image !== undefined) {
      product.image = req.body.image || "";
    }

    await product.save();

    const updatedProduct =
      await Product.findById(product._id).populate(
        "owner",
        "name email"
      );

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product: updatedProduct,
    });
  } catch (error) {
    console.error(
      "UPDATE PRODUCT ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ==========================
// DELETE PRODUCT
// ==========================

const deleteProduct = async (req, res) => {
  try {
    const product =
      await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    if (
      product.owner.toString() !==
      req.user.toString()
    ) {
      return res.status(403).json({
        success: false,
        message:
          "You are not allowed to delete this product",
      });
    }

    await Product.findByIdAndDelete(
      req.params.id
    );

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error(
      "DELETE PRODUCT ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ==========================
// ADD REVIEW
// ==========================

const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;

    if (!rating) {
      return res.status(400).json({
        success: false,
        message: "Rating is required",
      });
    }

    const product =
      await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const alreadyReviewed =
      product.reviews?.find(
        (review) =>
          review.user.toString() ===
          req.user.toString()
      );

    if (alreadyReviewed) {
      return res.status(400).json({
        success: false,
        message:
          "You have already reviewed this product",
      });
    }

    product.reviews.push({
      user: req.user,
      rating: Number(rating),
      comment: comment || "",
    });

    const totalRating =
      product.reviews.reduce(
        (sum, review) =>
          sum + Number(review.rating),
        0
      );

    product.rating =
      totalRating / product.reviews.length;

    await product.save();

    const updatedProduct =
      await Product.findById(product._id).populate(
        "owner",
        "name email"
      );

    return res.status(200).json({
      success: true,
      message: "Review added successfully",
      product: updatedProduct,
    });
  } catch (error) {
    console.error(
      "ADD REVIEW ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ==========================
// EXPORTS
// ==========================

module.exports = {
  createProduct,
  getAllProducts,
  searchProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getMyProducts,
  addReview,
};