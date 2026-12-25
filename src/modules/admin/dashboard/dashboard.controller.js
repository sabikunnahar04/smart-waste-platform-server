import { getDB } from "../../../config/db.js";
import { sendResponse } from "../../../utils/apiResponse.js";

const getDashboardStats = async (req, res) => {
  try {
    const db = getDB();

    const totalCustomers = await db.collection("user").countDocuments({
      role: "Customer",
    });

    const totalOperators = await db.collection("user").countDocuments({
      role: "Operator",
    });

    const totalCategories = await db.collection("categories").countDocuments();

    return sendResponse(res, 200, true, "Dashboard statistics fetched successfully", {
      totalCustomers,
      totalOperators,
      totalCategories,
    });
  } catch (error) {
    return sendResponse(res, 500, false, error.message);
  }
};

export { getDashboardStats };