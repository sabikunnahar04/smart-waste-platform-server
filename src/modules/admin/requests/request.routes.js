
import express from "express";

import verifyToken from "../../../middlewares/verifyToken.js";
import verifyRole from "../../../middlewares/verifyRole.js";

import {
  getAllRequestsController,
  getRequestByIdController,
  approveRequestController,
  rejectRequestController,
} from "./request.controller.js";

const router = express.Router();

router.get(
  "/",
  verifyToken,
  verifyRole("Admin"),
  getAllRequestsController
);

router.post(
  "/:id/approve",
  verifyToken,
  verifyRole("Admin"),
  approveRequestController
);

router.post(
  "/:id/reject",
  verifyToken,
  verifyRole("Admin"),
  rejectRequestController
);

router.get(
  "/:id",
  verifyToken,
  verifyRole("Admin"),
  getRequestByIdController
);

export default router;
