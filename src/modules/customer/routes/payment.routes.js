
import express from "express";
import verifyToken from "../../../middlewares/verifyToken.js";
import verifyRole from "../../../middlewares/verifyRole.js";

import {
  createCheckoutSessionController,
  getMyPaymentsController,
  getPaymentStatusController,
} from "../controllers/payment.controller.js";

const router = express.Router();

// Get Customer Payment History
router.get(
  "/",
  verifyToken,
  verifyRole("Customer"),
  getMyPaymentsController
);

// Verify Payment Status
router.get(
  "/verify/:sessionId",
  verifyToken,
  verifyRole("Customer"),
  getPaymentStatusController
);

// Create Stripe Checkout Session
router.post(
  "/:id/checkout",
  verifyToken,
  verifyRole("Customer"),
  createCheckoutSessionController
);

export default router;
