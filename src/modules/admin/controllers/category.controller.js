import {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} from "../services/category.service.js";

import { sendResponse } from "../../../utils/apiResponse.js";
import { ObjectId } from "mongodb";


const createCategoryController = async (req, res) => {
  try {
    const { name, description, image, pricePerKg, isActive } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      typeof image !== "string" ||
      !image.trim() ||
      pricePerKg === undefined ||
      typeof isActive !== "boolean"
    ) {
      return sendResponse(
        res,
        400,
        false,
        "Please provide all required category fields"
      );
    }

    const price = Number(pricePerKg);

    if (!Number.isFinite(price) || price <= 0) {
      return sendResponse(res, 400, false, "Invalid price per kg");
    }

    const category = await createCategory({
      name,
      description,
      image,
      pricePerKg: price,
      isActive,
    });

    return sendResponse(
      res,
      201,
      true,
      "Category created successfully",
      category
    );
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
};


const getAllCategoriesController = async (req, res) => {
  try {
    const categories = await getAllCategories();

    return sendResponse(
      res,
      200,
      true,
      "Categories fetched successfully",
      categories
    );
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
};


const getCategoryByIdController = async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return sendResponse(res, 400, false, "Invalid category ID");
    }

    const category = await getCategoryById(id);

    if (!category) {
      return sendResponse(res, 404, false, "Category not found");
    }

    return sendResponse(
      res,
      200,
      true,
      "Category fetched successfully",
      category
    );
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
};


const updateCategoryController = async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return sendResponse(res, 400, false, "Invalid category ID");
    }

    const category = await getCategoryById(id);

    if (!category) {
      return sendResponse(res, 404, false, "Category not found");
    }

    const allowedFields = [
      "name",
      "description",
      "image",
      "pricePerKg",
      "isActive",
    ];

    const fields = Object.keys(req.body);

    if (fields.length === 0 || fields.some((field) => !allowedFields.includes(field))) {
      return sendResponse(res, 400, false, "Invalid update fields");
    }

    const { name, description, image, pricePerKg, isActive } = req.body;

    if (name !== undefined && (typeof name !== "string" || !name.trim())) {
      return sendResponse(res, 400, false, "Invalid category name");
    }

    if (
      description !== undefined &&
      (typeof description !== "string" || !description.trim())
    ) {
      return sendResponse(res, 400, false, "Invalid description");
    }

    if (image !== undefined && (typeof image !== "string" || !image.trim())) {
      return sendResponse(res, 400, false, "Invalid image");
    }

    if (pricePerKg !== undefined) {
      const price = Number(pricePerKg);

      if (!Number.isFinite(price) || price <= 0) {
        return sendResponse(res, 400, false, "Invalid price per kg");
      }

      req.body.pricePerKg = price;
    }

    if (isActive !== undefined && typeof isActive !== "boolean") {
      return sendResponse(res, 400, false, "isActive must be true or false");
    }

    const updatedCategory = await updateCategory(id, req.body);

    return sendResponse(
      res,
      200,
      true,
      "Category updated successfully",
      updatedCategory
    );
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
};


const deleteCategoryController = async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return sendResponse(res, 400, false, "Invalid category ID");
    }

    const deleted = await deleteCategory(id);

    if (!deleted) {
      return sendResponse(res, 404, false, "Category not found");
    }

    return sendResponse(
      res,
      200,
      true,
      "Category deleted successfully"
    );
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
};

export {
  createCategoryController,
  getAllCategoriesController,
  getCategoryByIdController,
  updateCategoryController,
  deleteCategoryController,
};