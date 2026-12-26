import { ObjectId } from "mongodb";

import {
  createOperator,
  getAllOperators,
  getOperatorById,
  updateOperator,
  updateOperatorStatus,
} from "./operator.service.js";

import { sendResponse } from "../../../utils/apiResponse.js";


const createOperatorController = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !phone || !password) {
      return sendResponse(
        res,
        400,
        false,
        "Name, email, phone and password are required!"
      );
    }

    const operator = await createOperator({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      password,
    });

    return sendResponse(
      res,
      201,
      true,
      "Operator created successfully",
      operator
    );
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
};


const getAllOperatorsController = async (req, res) => {
  try {
    const operators = await getAllOperators();

    return sendResponse(
      res,
      200,
      true,
      "Operators fetched successfully",
      operators
    );
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
};


const getOperatorByIdController = async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return sendResponse(res, 400, false, "Invalid operator ID!");
    }

    const operator = await getOperatorById(id);

    if (!operator) {
      return sendResponse(res, 404, false, "Operator not found!");
    }

    return sendResponse(
      res,
      200,
      true,
      "Operator fetched successfully",
      operator
    );
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
};


const updateOperatorController = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone } = req.body;

    if (!ObjectId.isValid(id)) {
      return sendResponse(res, 400, false, "Invalid operator ID!");
    }

    if (
      (name !== undefined && (typeof name !== "string" || !name.trim())) ||
      (phone !== undefined && (typeof phone !== "string" || !phone.trim()))
    ) {
      return sendResponse(res, 400, false, "Invalid operator information!");
    }

    const updateData = {};

    if (name !== undefined) updateData.name = name.trim();
    if (phone !== undefined) updateData.phone = phone.trim();

    if (Object.keys(updateData).length === 0) {
      return sendResponse(
        res,
        400,
        false,
        "No update information provided!"
      );
    }

    const result = await updateOperator(id, updateData);

    if (result.matchedCount === 0) {
      return sendResponse(res, 404, false, "Operator not found!");
    }

    return sendResponse(res, 200, true, "Operator updated successfully");
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
};


const updateOperatorStatusController = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (!ObjectId.isValid(id)) {
      return sendResponse(res, 400, false, "Invalid operator ID!");
    }

    if (typeof isActive !== "boolean") {
      return sendResponse(res, 400, false, "Invalid operator status!");
    }

    const result = await updateOperatorStatus(id, isActive);

    if (result.matchedCount === 0) {
      return sendResponse(res, 404, false, "Operator not found!");
    }

    return sendResponse(res, 200, true, "Operator status updated successfully");
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
};

export {
  createOperatorController,
  getAllOperatorsController,
  getOperatorByIdController,
  updateOperatorController,
  updateOperatorStatusController,
};