
import { getAssignedRequests } from "./request.service.js";
import { sendResponse } from "../../../utils/apiResponse.js";

const getAssignedRequestsController = async (req, res) => {
  try {
    const result = await getAssignedRequests(req.user, req.query);

    return sendResponse(
      res,
      200,
      true,
      "Assigned requests retrieved successfully!",
      result
    );
  } catch (error) {
    return sendResponse(
      res,
      500,
      false,
      error.message || "Failed to retrieve assigned requests!"
    );
  }
};

export { getAssignedRequestsController };
