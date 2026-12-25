import express from "express";
import verifyToken from "../../../middlewares/verifyToken.js";
import verifyRole from "../../../middlewares/verifyRole.js";
import { getDashboardStats } from "./dashboard.controller.js";

const router = express.Router();

router.get(
  "/",
  verifyToken,
  verifyRole("Admin"),
  getDashboardStats
);

export default router;