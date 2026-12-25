import express from "express";

import verifyToken from "../../../middlewares/verifyToken.js";
import verifyRole from "../../../middlewares/verifyRole.js";

import {
  createCategoryController,
  getAllCategoriesController,
  getCategoryByIdController,
  updateCategoryController,
  deleteCategoryController,
} from "../controllers/category.controller.js";

const router = express.Router();


router.post(
  "/",
  verifyToken,
  verifyRole("Admin"),
  createCategoryController
);


router.get("/", getAllCategoriesController);


router.get("/:id", getCategoryByIdController);


router.patch(
  "/:id",
  verifyToken,
  verifyRole("Admin"),
  updateCategoryController
);


router.delete(
  "/:id",
  verifyToken,
  verifyRole("Admin"),
  deleteCategoryController
);

export default router;