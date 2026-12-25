import { ObjectId } from "mongodb";

import {
  createArea,
  getAllAreas,
  getAreaById,
  updateArea,
  deleteArea,
} from "./area.service.js";

import { sendResponse } from "../../../utils/apiResponse.js";


const createAreaController = async (req, res) => {
  try {
    const { name, city, description } = req.body;

    if (!name || !city || !description) {
      return sendResponse(
        res,
        400,
        false,
        "Name, city and description are required!"
      );
    }

    const area = await createArea({
      name: name.trim(),
      city: city.trim(),
      description: description.trim(),
    });

    return sendResponse(res, 201, true, "Area created successfully", area);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
};


const getAllAreasController = async (req, res) => {
  try {
    const areas = await getAllAreas();

    return sendResponse(res, 200, true, "Areas fetched successfully", areas);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
};


const getAreaByIdController = async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return sendResponse(res, 400, false, "Invalid area ID!");
    }

    const area = await getAreaById(id);

    if (!area) {
      return sendResponse(res, 404, false, "Area not found!");
    }

    return sendResponse(res, 200, true, "Area fetched successfully", area);
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
};


const updateAreaController = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, city, description, status } = req.body;

    if (!ObjectId.isValid(id)) {
      return sendResponse(res, 400, false, "Invalid area ID!");
    }

    if (name !== undefined && !name.trim()) {
      return sendResponse(res, 400, false, "Area name cannot be empty!");
    }

    if (city !== undefined && !city.trim()) {
      return sendResponse(res, 400, false, "City cannot be empty!");
    }

    if (description !== undefined && !description.trim()) {
      return sendResponse(res, 400, false, "Description cannot be empty!");
    }

    if (status !== undefined && !["Active", "Inactive"].includes(status)) {
      return sendResponse(res, 400, false, "Invalid area status!");
    }

    const updateData = {};

    if (name !== undefined) updateData.name = name.trim();
    if (city !== undefined) updateData.city = city.trim();
    if (description !== undefined) updateData.description = description.trim();
    if (status !== undefined) updateData.status = status;

    if (Object.keys(updateData).length === 0) {
      return sendResponse(res, 400, false, "No update information provided!");
    }

    const result = await updateArea(id, updateData);

    if (result.matchedCount === 0) {
      return sendResponse(res, 404, false, "Area not found!");
    }

    return sendResponse(res, 200, true, "Area updated successfully");
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
};


const deleteAreaController = async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return sendResponse(res, 400, false, "Invalid area ID!");
    }

    const result = await deleteArea(id);

    if (result.deletedCount === 0) {
      return sendResponse(res, 404, false, "Area not found!");
    }

    return sendResponse(res, 200, true, "Area deleted successfully");
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
};

export {
  createAreaController,
  getAllAreasController,
  getAreaByIdController,
  updateAreaController,
  deleteAreaController,
};