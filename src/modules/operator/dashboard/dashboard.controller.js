
import { getOperatorDashboard } from "./dashboard.service.js";
import { sendResponse } from "../../../utils/apiResponse.js";

const getOperatorDashboardController = async (req, res) => {
  try {
    const result = await getOperatorDashboard(req.user);

    return sendResponse(
      res,
      200,
      true,
      "Operator dashboard data fetched successfully!",
      result
    );
  } catch (error) {
    return sendResponse(
      res,
      500,
      false,
      error.message || "Failed to fetch operator dashboard data!"
    );
  }
};

export default getOperatorDashboardController;
