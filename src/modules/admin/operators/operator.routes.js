import express from "express";

import verifyToken from "../../../middlewares/verifyToken.js";
import verifyRole from "../../../middlewares/verifyRole.js";

import {
  createOperatorController,
  getAllOperatorsController,
  getOperatorByIdController,
  updateOperatorController,
  updateOperatorStatusController,
} from "./operator.controller.js";

const router = express.Router();


router.post(
  "/",
  verifyToken,
  verifyRole("Admin"),
  createOperatorController
);


router.get(
  "/",
  verifyToken,
  verifyRole("Admin"),
  getAllOperatorsController
);


router.get(
  "/:id",
  verifyToken,
  verifyRole("Admin"),
  getOperatorByIdController
);


router.patch(
  "/:id",
  verifyToken,
  verifyRole("Admin"),
  updateOperatorController
);


router.patch(
  "/:id/status",
  verifyToken,
  verifyRole("Admin"),
  updateOperatorStatusController
);

export default router;