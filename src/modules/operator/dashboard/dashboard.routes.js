
import express from "express";
import getOperatorDashboardController from "./dashboard.controller.js";
import verifyToken from "../../../middlewares/verifyToken.js";
import verifyRole from "../../../middlewares/verifyRole.js";

const router = express.Router();

router.get(
  "/",
  verifyToken,
  verifyRole("Operator"),
  getOperatorDashboardController
);

export default router;
