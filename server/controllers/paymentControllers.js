import razorpay from "../config/razorpay.js";
import crypto from "node:crypto";
import Cart from "../models/cartModel.js";

// Temporary storage for development.
// Replace with your database in production.
const orders = new Map();

// Create Razorpay order
export const createOrder = async (req, res) => {
  try {
    const userCart = await Cart.findOne({ user: req.user._id });

    // const amount = 100; // ₹499 in paise
    const amount = userCart.totalPrice * 100; // ₹499 in paise

    const options = {
      amount,
      currency: "INR",
      receipt: crypto.randomUUID(),
    };

    const order = await razorpay.orders.create(options);

    orders.set(order.id, {
      amount: order.amount,
      currency: order.currency,
      status: "pending",
    });

    res.status(201).json({
      success: true,
      order,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to create payment order",
    });
  }
};

// Verify Razorpay payment
export const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    const order = orders.get(razorpay_order_id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const expected = Buffer.from(generatedSignature);
    const received = Buffer.from(razorpay_signature || "");

    const isValid =
      expected.length === received.length &&
      crypto.timingSafeEqual(expected, received);

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature",
      });
    }

    // Fetch authoritative payment details
    const payment = await razorpay.payments.fetch(razorpay_payment_id);

    if (
      payment.order_id !== razorpay_order_id ||
      payment.amount !== order.amount ||
      payment.currency !== order.currency
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment details do not match",
      });
    }

    if (payment.status !== "captured") {
      return res.status(202).json({
        success: false,
        message: "Payment confirmation pending",
      });
    }

    order.status = "paid";
    order.paymentId = razorpay_payment_id;

    // Update your database order here.

    res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      paymentId: razorpay_payment_id,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Payment verification failed",
    });
  }
};
