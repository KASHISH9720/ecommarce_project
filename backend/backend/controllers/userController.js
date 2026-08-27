const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const crypto = require("crypto");
const Product = require("../models/product");


// ======================
// Register User
// ======================
const registerUser = async (req, res) => {
  try {

    const { name, email, password } = req.body;


    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill all fields",
      });
    }


    const existingUser = await User.findOne({ email });


    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }


    const hashedPassword = await bcrypt.hash(password, 10);


    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });


    res.status(201).json({
      success: true,
      message: "User Registered Successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });


  } catch (error) {

    console.log(error);

    res.status(500).json({
      success:false,
      message:"Server Error",
    });

  }
};



// ======================
// Login User
// ======================
const loginUser = async (req,res)=>{

try{

const {email,password}=req.body;


if(!email || !password){

return res.status(400).json({
success:false,
message:"Please fill all fields",
});

}


const user = await User.findOne({email});


if(!user){

return res.status(404).json({
success:false,
message:"User not found",
});

}


const isMatch = await bcrypt.compare(
password,
user.password
);


if(!isMatch){

return res.status(401).json({
success:false,
message:"Invalid email or password",
});

}



const token = jwt.sign(
{
id:user._id
},
process.env.JWT_SECRET,
{
expiresIn:"7d"
}
);



res.status(200).json({

success:true,
message:"Login Successful",

token,

user:{
id:user._id,
name:user.name,
email:user.email
}

});


}catch(error){

console.log(error);

res.status(500).json({
success:false,
message:"Server Error"
});

}

};



// ======================
// Get User Profile
// ======================
const getUserProfile = async(req,res)=>{

try{


const user = await User
.findById(req.user)
.select("-password");


if(!user){

return res.status(404).json({
success:false,
message:"User not found"
});

}


res.status(200).json({

success:true,
user

});


}catch(error){

console.log(error);


res.status(500).json({

success:false,
message:"Server Error"

});

}

};



// ======================
// Update User Profile
// ======================
const updateUserProfile = async (req, res) => {
  try {
    const { name, email } = req.body;

    const user = await User.findById(req.user);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Update name
    if (name !== undefined && name.trim() !== "") {
      user.name = name.trim();
    }

    // Update email
    if (email !== undefined && email.trim() !== "") {
      const existingUser = await User.findOne({
        email: email.trim(),
        _id: { $ne: req.user },
      });

      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: "Email already in use",
        });
      }

      user.email = email.trim();
    }

    const updatedUser = await user.save();

    res.status(200).json({
      success: true,
      message: "Profile Updated Successfully",
      user: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
      },
    });
  } catch (error) {
    console.log("UPDATE PROFILE ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


// ======================
// Change Password
// ======================
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // Check fields
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Please provide current password and new password",
      });
    }

    // New password length
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters",
      });
    }

    // Find user
    const user = await User.findById(req.user);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Compare current password
    const isMatch = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    user.password = hashedPassword;

    await user.save();

    res.status(200).json({
      success: true,
      message: "Password Changed Successfully",
    });
  } catch (error) {
    console.log("CHANGE PASSWORD ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


// ======================
// Forgot Password
// ======================
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Please provide email",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");

    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

    await user.save();

    res.status(200).json({
      success: true,
      message: "Password reset token generated",
      resetToken,
    });
  } catch (error) {
    console.log("FORGOT PASSWORD ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// ======================
// Reset Password
// ======================
const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Please provide token and new password",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters",
      });
    }

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: {
        $gt: Date.now(),
      },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired reset token",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    user.password = hashedPassword;

    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;

    await user.save();

    res.status(200).json({
      success: true,
      message: "Password Reset Successfully",
    });
  } catch (error) {
    console.log("RESET PASSWORD ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


// ======================
// Add Product to Wishlist
// ======================
const addToWishlist = async (req, res) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required",
      });
    }

    const user = await User.findById(req.user);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const productExists = await Product.findById(productId);

    if (!productExists) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const alreadyAdded = user.wishlist.some(
      (id) => id.toString() === productId
    );

    if (alreadyAdded) {
      return res.status(400).json({
        success: false,
        message: "Product already in wishlist",
      });
    }

    user.wishlist.push(productId);

    await user.save();

    res.status(200).json({
      success: true,
      message: "Product Added to Wishlist",
      wishlist: user.wishlist,
    });
  } catch (error) {
    console.log("ADD WISHLIST ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// ======================
// Get Wishlist
// ======================
const getWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user)
      .populate("wishlist");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      count: user.wishlist.length,
      wishlist: user.wishlist,
    });
  } catch (error) {
    console.log("GET WISHLIST ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// ======================
// Remove Product from Wishlist
// ======================
const removeFromWishlist = async (req, res) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required",
      });
    }

    const user = await User.findById(req.user);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const wishlistItemExists = user.wishlist.some(
      (id) => id.toString() === productId
    );

    if (!wishlistItemExists) {
      return res.status(404).json({
        success: false,
        message: "Product is not in wishlist",
      });
    }

    user.wishlist = user.wishlist.filter(
      (id) => id.toString() !== productId
    );

    await user.save();

    res.status(200).json({
      success: true,
      message: "Product Removed from Wishlist",
      wishlist: user.wishlist,
    });
  } catch (error) {
    console.log("REMOVE WISHLIST ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};







module.exports = {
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

};