import express from "express";

import verifyToken from "../../../middlewares/verifyToken.js";
import verifyRole from "../../../middlewares/verifyRole.js";
import upload from "../../../middlewares/upload.js";

import {
  createCategoryController,
  getAllCategoriesController,
  getActiveCategoriesController,
  getCategoryByIdController,
  updateCategoryController,
  deleteCategoryController,
} from "../controllers/category.controller.js";

const router = express.Router();

router.post(
  "/",
  verifyToken,
  verifyRole("Admin"),
  upload.single("image"),
  createCategoryController
);

router.get("/", getAllCategoriesController);

router.get("/active", getActiveCategoriesController);

router.get("/:id", getCategoryByIdController);

router.patch(
  "/:id",
  verifyToken,
  verifyRole("Admin"),
  upload.single("image"),
  updateCategoryController
);

router.delete(
  "/:id",
  verifyToken,
  verifyRole("Admin"),
  deleteCategoryController
);

export default router;