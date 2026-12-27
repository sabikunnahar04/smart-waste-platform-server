import {
  createRequest,
  getMyRequests,
  getRequestById,
  cancelRequest,
} from "../services/request.service.js";

import { sendResponse } from "../../../utils/apiResponse.js";


const createRequestController = async (req, res) => {
  try {
    const request = await createRequest(req.body, req.user);

    return sendResponse(
      res,
      201,
      true,
      "Waste pickup request created successfully!",
      request
    );
  } catch (error) {
    return sendResponse(
      res,
      400,
      false,
      error.message
    );
  }
};


const getMyRequestsController = async (req, res) => {
  try {
    const requests = await getMyRequests(req.user);

    return sendResponse(
      res,
      200,
      true,
      "My requests retrieved successfully!",
      requests
    );
  } catch (error) {
    return sendResponse(
      res,
      400,
      false,
      error.message
    );
  }
};

const getRequestByIdController = async (req, res) => {
  try {
    const request = await getRequestById(req.params.id, req.user);

    return sendResponse(
      res,
      200,
      true,
      "Request retrieved successfully!",
      request
    );
  } catch (error) {
    return sendResponse(
      res,
      404,
      false,
      error.message
    );
  }
};

const cancelRequestController = async (req, res) => {
  try {
    const request = await cancelRequest(req.params.id, req.user);

    return sendResponse(
      res,
      200,
      true,
      "Request cancelled successfully!",
      request
    );
  } catch (error) {
    return sendResponse(
      res,
      400,
      false,
      error.message
    );
  }
};

export {
  createRequestController,
  getMyRequestsController,
  getRequestByIdController,
  cancelRequestController,
};