
import { getDB } from "../../../config/db.js";
import { getRequestCollection } from "../models/request.model.js";

const getCustomerDashboard = async (authenticatedUser) => {
  const db = getDB();
  const users = db.collection("user");
  const requestsCollection = getRequestCollection();

 
  const customer = await users.findOne({
    email: authenticatedUser.email,
    role: "Customer",
  });

  if (!customer) {
    throw new Error("Customer account not found!");
  }

  
  const requests = await requestsCollection
    .find({ "customer.userId": customer._id })
    .sort({ createdAt: -1 })
    .toArray();

  const totalRequests = requests.length;

  const pendingRequests = requests.filter((request) =>
    ["REQUESTED", "APPROVED"].includes(request.status)
  ).length;

  const scheduledRequests = requests.filter(
    (request) => request.status === "SCHEDULED"
  ).length;

  const completedRequests = requests.filter(
    (request) => request.status === "COMPLETED"
  ).length;

 
  const totalWasteCollected = requests.reduce((total, request) => {
    if (request.actualTotalWeight !== undefined) {
      return total + Number(request.actualTotalWeight || 0);
    }

    const categoryWeight = (request.categories || []).reduce(
      (sum, category) => sum + Number(category.actualWeight || 0),
      0
    );

    return total + categoryWeight;
  }, 0);

 
  const totalAmountPaid = requests.reduce((total, request) => {
    if (request.paymentStatus === "PAID") {
      return total + Number(
        request.finalTotalFee ?? request.finalFee ?? 0
      );
    }

    return total;
  }, 0);

  
  const statuses = [
    "REQUESTED",
    "APPROVED",
    "REJECTED",
    "SCHEDULED",
    "COLLECTED",
    "AWAITING_PAYMENT",
    "PAID",
    "COMPLETED",
    "CANCELLED",
  ];

  const statusOverview = statuses.map((status) => ({
    status,
    count: requests.filter((request) => request.status === status).length,
  }));

  
  const recentRequests = requests.slice(0, 5);

  return {
    statistics: {
      totalRequests,
      pendingRequests,
      scheduledRequests,
      completedRequests,
      totalWasteCollected,
      totalAmountPaid,
    },
    statusOverview,
    recentRequests,
  };
};

export { getCustomerDashboard };
