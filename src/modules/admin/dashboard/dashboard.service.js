
import { getDB } from "../../../config/db.js";
import { getPaymentCollection } from "../../customer/models/payment.model.js";

const getDashboardStats = async () => {
  const db = getDB();

  const users = db.collection("user");
  const requests = db.collection("requests");
  const payments = getPaymentCollection();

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
    wasteStats,
    recyclingStats,
    revenueStats,
    monthlyRevenue,
    monthlyWaste,
    areaWiseStats,
    recyclingCenterStats,
  ] = await Promise.all([
    // Total Customers
    users.countDocuments({ role: "Customer" }),

    // Total Operators
    users.countDocuments({ role: "Operator" }),

    // Total Requests
    requests.countDocuments(),

    // Pending Requests
    requests.countDocuments({ status: "REQUESTED" }),

    // Scheduled Requests
    requests.countDocuments({ status: "SCHEDULED" }),

    // Completed Requests
    requests.countDocuments({ status: "COMPLETED" }),

    // Request Status Distribution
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

    // Monthly Requests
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

    // Category Distribution by Actual Collected Weight
    requests.aggregate([
      {
        $unwind: "$categories",
      },
      {
        $match: {
          "categories.actualWeight": { $exists: true },
        },
      },
      {
        $group: {
          _id: "$categories.categoryName",
          totalWeight: { $sum: "$categories.actualWeight" },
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

    // Total Waste Collected
    requests.aggregate([
      {
        $group: {
          _id: null,
          totalWasteCollected: {
            $sum: { $ifNull: ["$actualTotalWeight", 0] },
          },
        },
      },
    ]).toArray(),

    // Total Recycled and Non-Recycled Waste
    requests.aggregate([
      {
        $unwind: "$categories",
      },
      {
        $group: {
          _id: null,
          totalRecycledWaste: {
            $sum: { $ifNull: ["$categories.recyclableWeight", 0] },
          },
          totalNonRecycledWaste: {
            $sum: { $ifNull: ["$categories.nonRecyclableWeight", 0] },
          },
        },
      },
    ]).toArray(),

    // Total Revenue from Successful Payments
    payments.aggregate([
      {
        $match: {
          status: "PAID",
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: {
            $sum: "$finalFeeBDT",
          },
        },
      },
    ]).toArray(),

    // Monthly Revenue
    payments.aggregate([
      {
        $match: {
          status: "PAID",
          paidAt: { $exists: true },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$paidAt" },
            month: { $month: "$paidAt" },
          },
          totalRevenue: { $sum: "$finalFeeBDT" },
        },
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1,
        },
      },
    ]).toArray(),

    // Monthly Waste Collection
    requests.aggregate([
      {
        $match: {
          collectedAt: { $exists: true },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$collectedAt" },
            month: { $month: "$collectedAt" },
          },
          totalWaste: {
            $sum: { $ifNull: ["$actualTotalWeight", 0] },
          },
        },
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1,
        },
      },
    ]).toArray(),

    // Area-wise Collection Statistics
    requests.aggregate([
      {
        $match: {
          "area.name": { $exists: true },
          actualTotalWeight: { $exists: true },
        },
      },
      {
        $group: {
          _id: "$area.name",
          totalRequests: { $sum: 1 },
          totalWaste: { $sum: "$actualTotalWeight" },
        },
      },
      {
        $project: {
          _id: 0,
          area: "$_id",
          totalRequests: 1,
          totalWaste: 1,
        },
      },
      {
        $sort: {
          totalWaste: -1,
        },
      },
    ]).toArray(),

    // Recycling Center Performance
    requests.aggregate([
      {
        $match: {
          "recyclingCenter.centerId": { $exists: true, $ne: null },
        },
      },
      {
        $group: {
          _id: {
            centerId: "$recyclingCenter.centerId",
            centerName: "$recyclingCenter.name",
            location: "$recyclingCenter.location",
          },
          totalRequests: { $sum: 1 },
          totalRecyclableWeight: {
            $sum: {
              $reduce: {
                input: { $ifNull: ["$categories", []] },
                initialValue: 0,
                in: {
                  $add: [
                    "$$value",
                    { $ifNull: ["$$this.recyclableWeight", 0] },
                  ],
                },
              },
            },
          },
          totalNonRecyclableWeight: {
            $sum: {
              $reduce: {
                input: { $ifNull: ["$categories", []] },
                initialValue: 0,
                in: {
                  $add: [
                    "$$value",
                    { $ifNull: ["$$this.nonRecyclableWeight", 0] },
                  ],
                },
              },
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          centerId: "$_id.centerId",
          centerName: "$_id.centerName",
          location: "$_id.location",
          totalRequests: 1,
          totalRecyclableWeight: 1,
          totalNonRecyclableWeight: 1,
        },
      },
      {
        $sort: {
          totalRecyclableWeight: -1,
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

    totalWasteCollected: wasteStats[0]?.totalWasteCollected || 0,

    totalRecycledWaste: recyclingStats[0]?.totalRecycledWaste || 0,

    totalRevenue: revenueStats[0]?.totalRevenue || 0,

    totalNonRecycledWaste:
      recyclingStats[0]?.totalNonRecycledWaste || 0,

    monthlyRequests,
    monthlyRevenue,
    monthlyWaste,
    categoryDistribution,
    areaWiseStats,
    recyclingCenterStats,

    recycledVsNonRecycled: [
      {
        type: "Recycled",
        totalWeight: recyclingStats[0]?.totalRecycledWaste || 0,
      },
      {
        type: "Non-Recycled",
        totalWeight: recyclingStats[0]?.totalNonRecycledWaste || 0,
      },
    ],

    requestStatusDistribution,
  };
};

export { getDashboardStats };
