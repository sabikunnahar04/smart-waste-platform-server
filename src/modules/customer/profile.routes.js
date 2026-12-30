
import express from "express";

import verifyToken from "../../middlewares/verifyToken.js";
import upload from "../../middlewares/upload.js";

import {
  uploadProfileImageController,
} from "./controllers/profile.controller.js";

const router = express.Router();

router.patch(
  "/profile/image",
  verifyToken,
  upload.single("image"),
  uploadProfileImageController
);

export default router;
