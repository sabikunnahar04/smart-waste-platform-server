import express from "express";

import verifyToken from "../../../middlewares/verifyToken.js";
import verifyRole from "../../../middlewares/verifyRole.js";

import {
  createAreaController,
  getAllAreasController,
  getAreaByIdController,
  updateAreaController,
  deleteAreaController,
} from "./area.controller.js";

const router = express.Router();


router.post("/", verifyToken, verifyRole("Admin"), createAreaController);


router.get("/", getAllAreasController);


router.get("/:id", getAreaByIdController);


router.patch("/:id", verifyToken, verifyRole("Admin"), updateAreaController);


router.delete("/:id", verifyToken, verifyRole("Admin"), deleteAreaController);

export default router;