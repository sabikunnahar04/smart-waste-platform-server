import {
  getAllRequests,
  getRequestById,
} from "./request.service.js";

import { sendResponse } from "../../../utils/apiResponse.js";

const getAllRequestsController = async (req, res) => {
  try {
    const requests = await getAllRequests(req.query);

    return sendResponse(
      res,
      200,
      true,
      "All requests fetched successfully!",
      requests
    );
  } catch (error) {
    return sendResponse(
      res,
      500,
      false,
      error.message || "Failed to fetch requests!"
    );
  }
};

const getRequestByIdController = async (req, res) => {
  try {
    const request = await getRequestById(req.params.id);

    return sendResponse(
      res,
      200,
      true,
      "Request details fetched successfully!",
      request
    );
  } catch (error) {
    const statusCode =
      error.message === "Request not found!" ? 404 : 400;

    return sendResponse(
      res,
      statusCode,
      false,
      error.message || "Failed to fetch request details!"
    );
  }
};

export {
  getAllRequestsController,
  getRequestByIdController,
};