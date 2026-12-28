
import { saveRecyclingData } from "./recycling.service.js";
import { sendResponse } from "../../../utils/apiResponse.js";

const saveRecyclingController = async (req, res) => {
  try {
    const request = await saveRecyclingData(
      req.params.id,
      req.user,
      req.body
    );

    return sendResponse(
      res,
      200,
      true,
      "Recycling information saved successfully!",
      request
    );
  } catch (error) {
    const statusCode =
      error.message === "Assigned request not found!" ? 404 : 400;

    return sendResponse(
      res,
      statusCode,
      false,
      error.message || "Failed to save recycling information!"
    );
  }
};

export { saveRecyclingController };
