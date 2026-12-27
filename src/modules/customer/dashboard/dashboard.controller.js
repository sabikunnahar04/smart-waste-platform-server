
import { getCustomerDashboard } from "./dashboard.service.js";
import { sendResponse } from "../../../utils/apiResponse.js";

const getCustomerDashboardController = async (req, res) => {
  try {
    const result = await getCustomerDashboard(req.user);

    return sendResponse(
      res,
      200,
      true,
      "Customer dashboard data fetched successfully!",
      result
    );
  } catch (error) {
    return sendResponse(
      res,
      500,
      false,
      error.message || "Failed to fetch dashboard data!"
    );
  }
};

export default getCustomerDashboardController;
