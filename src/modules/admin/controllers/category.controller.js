
import {
  createCategory,
  getAllCategories,
  getActiveCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} from "../services/category.service.js";

import { sendResponse } from "../../../utils/apiResponse.js";
import { ObjectId } from "mongodb";
import uploadToCloudinary from "../../../utils/uploadToCloudinary.js";


const createCategoryController = async (req, res) => {
  try {
    const { name, description, pricePerKg, isActive } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      !req.file ||
      pricePerKg === undefined ||
      isActive === undefined
    ) {
      return sendResponse(
        res,
        400,
        false,
        "Please provide all required category fields and image"
      );
    }

    const price = Number(pricePerKg);

    if (!Number.isFinite(price) || price <= 0) {
      return sendResponse(res, 400, false, "Invalid price per kg");
    }

    const imageResult = await uploadToCloudinary(req.file.buffer);

    const category = await createCategory({
      name,
      description,
      image: imageResult.secure_url,
      pricePerKg: price,
      isActive: isActive === "true",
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


const getActiveCategoriesController = async (req, res) => {
  try {
    const categories = await getActiveCategories();

    return sendResponse(
      res,
      200,
      true,
      "Active categories fetched successfully",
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

    const { name, description, pricePerKg, isActive } = req.body;

    const updates = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return sendResponse(res, 400, false, "Invalid category name");
      }
      updates.name = name.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string" || !description.trim()) {
        return sendResponse(res, 400, false, "Invalid description");
      }
      updates.description = description.trim();
    }

    if (pricePerKg !== undefined) {
      const price = Number(pricePerKg);

      if (!Number.isFinite(price) || price <= 0) {
        return sendResponse(res, 400, false, "Invalid price per kg");
      }

      updates.pricePerKg = price;
    }

    if (isActive !== undefined) {
      if (isActive !== "true" && isActive !== "false") {
        return sendResponse(res, 400, false, "Invalid isActive value");
      }

      updates.isActive = isActive === "true";
    }

    if (req.file) {
      const imageResult = await uploadToCloudinary(req.file.buffer);
      updates.image = imageResult.secure_url;
    }

    if (Object.keys(updates).length === 0) {
      return sendResponse(res, 400, false, "No valid update fields provided");
    }

    const updatedCategory = await updateCategory(id, updates);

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
  getActiveCategoriesController,
  getCategoryByIdController,
  updateCategoryController,
  deleteCategoryController,
};
