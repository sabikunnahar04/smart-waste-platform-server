
import { getAssignedRequestById } from "./request-details.service.js";
import { sendResponse } from "../../../utils/apiResponse.js";

const getAssignedRequestDetailsController = async (req, res) => {
  try {
    const request = await getAssignedRequestById(
      req.params.id,
      req.user
    );

    return sendResponse(
      res,
      200,
      true,
      "Assigned request details retrieved successfully!",
      request
    );
  } catch (error) {
    const statusCode = error.message === "Assigned request not found!" ? 404 : 400;

    return sendResponse(
      res,
      statusCode,
      false,
      error.message || "Failed to retrieve request details!"
    );
  }
};

export { getAssignedRequestDetailsController };
