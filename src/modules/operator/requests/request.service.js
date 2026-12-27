
import { ObjectId } from "mongodb";
import { getRequestCollection } from "../../customer/models/request.model.js";

const getAssignedRequests = async (authenticatedUser, query = {}) => {
  if (!ObjectId.isValid(authenticatedUser.id)) {
    throw new Error("Invalid Operator ID!");
  }

  const requestsCollection = getRequestCollection();
  const operatorId = new ObjectId(authenticatedUser.id);

  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 10));
  const skip = (page - 1) * limit;

  const filter = {
    "operator.userId": operatorId,
  };

  if (query.search?.trim()) {
    const searchText = query.search
      .trim()
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filter.$or = [
      { requestNumber: { $regex: searchText, $options: "i" } },
      { "customer.name": { $regex: searchText, $options: "i" } },
    ];
  }

  if (query.status && query.status !== "ALL") {
    filter.status = query.status;
  }

  const sortOrder = query.sortOrder === "oldest" ? 1 : -1;

  const totalRequests = await requestsCollection.countDocuments(filter);

  const requests = await requestsCollection
    .find(filter)
    .sort({ createdAt: sortOrder })
    .skip(skip)
    .limit(limit)
    .toArray();

  return {
    requests,
    pagination: {
      currentPage: page,
      limit,
      totalRequests,
      totalPages: Math.ceil(totalRequests / limit),
    },
  };
};

export { getAssignedRequests };
