// Payment controller logic


// controllers/paymentController.js

const Razorpay = require("razorpay");
const crypto = require("crypto");
const User = require("../models/User");
const Transaction = require("../models/Transaction");

// Razorpay instance with error handling
let razorpay;
try {
  razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_dummy_key',
    key_secret: process.env.RAZORPAY_SECRET || 'dummy_secret',
  });
} catch (error) {
  console.log('⚠️ Razorpay initialization failed:', error.message);
  razorpay = null;
}

// Create Razorpay Order
exports.createOrder = async (req, res) => {
  if (!razorpay) {
    return res.status(500).json({ 
      success: false, 
      message: "Payment gateway not configured" 
    });
  }

  const { amount, currency } = req.body;
  try {
    const options = {
      amount: amount * 100, // in paise
      currency: currency || "INR",
      receipt: `receipt_order_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);
    res.status(200).json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: "Order creation failed", error: err.message });
  }
};

// Verify Payment and Update Wallet
exports.verifyPayment = async (req, res) => {
  if (!razorpay) {
    return res.status(500).json({ 
      success: false, 
      message: "Payment gateway not configured" 
    });
  }

  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    amount,
  } = req.body;

  try {
    // Step 1: Verify signature
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_SECRET || 'dummy_secret')
      .update(body.toString())
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ success: false, message: "Payment signature invalid" });
    }

    // Step 2: Update user wallet
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.walletBalance += amount;
    await user.save();

    // Step 3: Save transaction
    await Transaction.create({
      userId: user._id,
      type: 'add',
      amount: amount,
      status: 'success',
      metadata: {
        razorpay_payment_id,
        razorpay_order_id
      }
    });

    res.status(200).json({ success: true, message: "Payment verified and wallet updated" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Verification failed", error: err.message });
  }
};