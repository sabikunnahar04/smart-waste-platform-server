
import { collectRequest } from "./collection.service.js";
import { sendResponse } from "../../../utils/apiResponse.js";

const collectRequestController = async (req, res) => {
  try {
    const request = await collectRequest(
      req.params.id,
      req.user,
      req.body
    );

    return sendResponse(
      res,
      200,
      true,
      "Waste collection recorded successfully!",
      request
    );
  } catch (error) {
    const statusCode =
      error.message === "Assigned request not found!" ? 404 : 400;

    return sendResponse(
      res,
      statusCode,
      false,
      error.message || "Failed to record waste collection!"
    );
  }
};

export { collectRequestController };
