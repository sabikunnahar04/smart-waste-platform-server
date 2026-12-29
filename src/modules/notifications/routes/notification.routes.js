import express from "express";
import verifyToken from "../../../middlewares/verifyToken.js";

import {
  getNotifications,
  readNotification,
} from "../controllers/notification.controller.js";

const router = express.Router();

router.get("/", verifyToken, getNotifications);
router.patch("/:id/read", verifyToken, readNotification);

export default router;