
import express from "express";
import verifyToken from "../../../middlewares/verifyToken.js";
import verifyRole from "../../../middlewares/verifyRole.js";
import { createCheckoutSessionController } from "../controllers/payment.controller.js";

const router = express.Router();

router.post(
  "/:id/checkout",
  verifyToken,
  verifyRole("Customer"),
  createCheckoutSessionController
);

export default router;
