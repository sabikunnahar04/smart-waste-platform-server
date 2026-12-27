import { schedulePickup } from "./schedule.service.js";
import { sendResponse } from "../../../utils/apiResponse.js";

const schedulePickupController = async (req, res) => {
  try {
    const request = await schedulePickup(
      req.params.id,
      req.user,
      req.body
    );

    return sendResponse(
      res,
      200,
      true,
      "Pickup scheduled successfully!",
      request
    );
  } catch (error) {
    const statusCode =
      error.message === "Assigned request not found!" ? 404 : 400;

    return sendResponse(
      res,
      statusCode,
      false,
      error.message || "Failed to schedule pickup!"
    );
  }
};

export { schedulePickupController };