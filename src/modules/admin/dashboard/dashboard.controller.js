
import { sendResponse } from "../../../utils/apiResponse.js";
import { getDashboardStats as getDashboardStatsService } from "./dashboard.service.js";

const getDashboardStats = async (req, res) => {
  try {
    const stats = await getDashboardStatsService();

    return sendResponse(
      res,
      200,
      true,
      "Dashboard statistics fetched successfully!",
      stats
    );
  } catch (error) {
    return sendResponse(
      res,
      500,
      false,
      error.message || "Failed to fetch dashboard statistics!"
    );
  }
};

export { getDashboardStats };
