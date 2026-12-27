import express from "express";

import verifyToken from "../../../middlewares/verifyToken.js";
import verifyRole from "../../../middlewares/verifyRole.js";

import {
  getAllRequestsController,
  getRequestByIdController,
} from "./request.controller.js";

const router = express.Router();

router.get(
  "/",
  verifyToken,
  verifyRole("Admin"),
  getAllRequestsController
);

router.get(
  "/:id",
  verifyToken,
  verifyRole("Admin"),
  getRequestByIdController
);

export default router;