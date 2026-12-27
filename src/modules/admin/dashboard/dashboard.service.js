
import { getDB } from "../../../config/db.js";

const getDashboardStats = async () => {
  const db = getDB();

  const users = db.collection("user");
  const requests = db.collection("requests");

  const [
    totalCustomers,
    totalOperators,
    totalRequests,
    pendingRequests,
    scheduledRequests,
    completedRequests,
    requestStatusDistribution,
    monthlyRequests,
    categoryDistribution,
  ] = await Promise.all([
    users.countDocuments({ role: "Customer" }),

    users.countDocuments({ role: "Operator" }),

    requests.countDocuments(),

    requests.countDocuments({ status: "REQUESTED" }),

    requests.countDocuments({ status: "SCHEDULED" }),

    requests.countDocuments({ status: "COMPLETED" }),

    requests.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          status: "$_id",
          count: 1,
        },
      },
    ]).toArray(),

    requests.aggregate([
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          totalRequests: { $sum: 1 },
        },
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1,
        },
      },
    ]).toArray(),

    requests.aggregate([
      { $unwind: "$categories" },
      {
        $group: {
          _id: "$categories.categoryName",
          totalWeight: { $sum: "$categories.estimatedWeight" },
        },
      },
      {
        $project: {
          _id: 0,
          category: "$_id",
          totalWeight: 1,
        },
      },
    ]).toArray(),
  ]);

  return {
    totalCustomers,
    totalOperators,
    totalRequests,
    pendingRequests,
    scheduledRequests,
    completedRequests,

    // These will be connected to collection and payment features later.
    totalWasteCollected: 0,
    totalRecycledWaste: 0,
    totalRevenue: 0,

    monthlyRequests,
    monthlyRevenue: [],
    categoryDistribution,
    recycledVsNonRecycled: [],
    requestStatusDistribution,
  };
};

export { getDashboardStats };
