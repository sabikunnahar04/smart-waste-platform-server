
import express from "express";

import verifyToken from "../../../middlewares/verifyToken.js";
import verifyRole from "../../../middlewares/verifyRole.js";

import {
  createRequestController,
  getMyRequestsController,
  getRequestByIdController,
  cancelRequestController,
} from "../controllers/request.controller.js";

const router = express.Router();

router.post(
  "/",
  verifyToken,
  verifyRole("Customer"),
  createRequestController
);

router.get(
  "/",
  verifyToken,
  verifyRole("Customer"),
  getMyRequestsController
);

router.get(
  "/:id",
  verifyToken,
  verifyRole("Customer"),
  getRequestByIdController
);

router.patch(
  "/:id/cancel",
  verifyToken,
  verifyRole("Customer"),
  cancelRequestController
);

export default router;
