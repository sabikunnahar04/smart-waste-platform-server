
import { ObjectId } from "mongodb";
import { getRequestCollection } from "../../customer/models/request.model.js";

const getOperatorDashboard = async (authenticatedUser) => {
  if (!ObjectId.isValid(authenticatedUser.id)) {
    throw new Error("Invalid operator ID!");
  }

  const operatorId = new ObjectId(authenticatedUser.id);
  const requestsCollection = getRequestCollection();

  const requests = await requestsCollection
    .find({ "operator.userId": operatorId })
    .sort({ createdAt: -1 })
    .toArray();

  const totalAssignedRequests = requests.length;

  const newAssignedRequests = requests.filter(
    (request) => request.status === "APPROVED"
  ).length;

  const scheduledRequests = requests.filter(
    (request) => request.status === "SCHEDULED"
  ).length;

  const collectedRequests = requests.filter(
    (request) => request.status === "COLLECTED"
  ).length;

  const completedRequests = requests.filter(
    (request) => request.status === "COMPLETED"
  ).length;

  const monthlyCollection = await requestsCollection
    .aggregate([
      {
        $match: {
          "operator.userId": operatorId,
          status: {
            $in: ["COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED"],
          },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$updatedAt" },
            month: { $month: "$updatedAt" },
          },
          totalWeight: {
            $sum: { $ifNull: ["$actualTotalWeight", 0] },
          },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ])
    .toArray();

  const categoryDistribution = await requestsCollection
    .aggregate([
      {
        $match: {
          "operator.userId": operatorId,
        },
      },
      { $unwind: "$categories" },
      {
        $group: {
          _id: "$categories.name",
          totalWeight: {
            $sum: {
              $ifNull: [
                "$categories.actualWeight",
                "$categories.estimatedWeight",
              ],
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          category: "$_id",
          totalWeight: 1,
        },
      },
    ])
    .toArray();

  return {
    statistics: {
      totalAssignedRequests,
      newAssignedRequests,
      scheduledRequests,
      collectedRequests,
      completedRequests,
    },
    monthlyCollection,
    categoryDistribution,
  };
};

export { getOperatorDashboard };
