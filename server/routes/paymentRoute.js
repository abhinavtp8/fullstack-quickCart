import express from "express";
import {} from "../controllers/paymentControllers.js";
import authenticate from "../middlewares/authMiddleware.js";
import { createOrder, verifyPayment } from "../controllers/paymentControllers.js";

const router = express.Router();

router.post("/create-order", authenticate, createOrder);
router.post("/verify-payment", authenticate, verifyPayment);

export default router;
