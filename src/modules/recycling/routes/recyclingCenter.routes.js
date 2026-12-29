import express from "express";
import verifyToken from "../../../middlewares/verifyToken.js";
import verifyRole from "../../../middlewares/verifyRole.js";

import {
  getActiveRecyclingCentersController,
} from "../controllers/recyclingCenter.controller.js";

const router = express.Router();

router.get(
  "/",
  verifyToken,
  verifyRole("Operator"),
  getActiveRecyclingCentersController
);

export default router;