import { getActiveRecyclingCenters } from "../services/recyclingCenter.service.js";

const getActiveRecyclingCentersController = async (req, res) => {
  try {
    const centers = await getActiveRecyclingCenters();

    res.status(200).json({
      success: true,
      message: "Active recycling centers fetched successfully!",
      data: centers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch recycling centers!",
    });
  }
};

export { getActiveRecyclingCentersController };