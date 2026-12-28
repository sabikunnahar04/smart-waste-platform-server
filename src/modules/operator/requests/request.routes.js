
import express from "express";
import verifyToken from "../../../middlewares/verifyToken.js";
import verifyRole from "../../../middlewares/verifyRole.js";

import { getAssignedRequestsController } from "./request.controller.js";
import { getAssignedRequestDetailsController } from "./request-details.controller.js";
import { schedulePickupController } from "./schedule.controller.js";
import { collectRequestController } from "./collection.controller.js";
import { saveRecyclingController } from "./recycling.controller.js";

const router = express.Router();

router.get("/", verifyToken, verifyRole("Operator"), getAssignedRequestsController);

router.patch("/:id/schedule", verifyToken, verifyRole("Operator"), schedulePickupController);

router.patch("/:id/collect", verifyToken, verifyRole("Operator"), collectRequestController);

router.patch("/:id/recycling", verifyToken, verifyRole("Operator"), saveRecyclingController);

router.get("/:id", verifyToken, verifyRole("Operator"), getAssignedRequestDetailsController);

export default router;
