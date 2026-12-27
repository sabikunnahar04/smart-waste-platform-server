import { ObjectId } from "mongodb";
import { getRequestCollection } from "./request.model.js";

const getAllRequests = async (query = {}) => {
  const requests = getRequestCollection();

  const { search, status, paymentStatus } = query;

  const filter = {};

  if (status && status !== "ALL") {
    filter.status = status;
  }

  if (paymentStatus && paymentStatus !== "ALL") {
    filter.paymentStatus = paymentStatus;
  }

  if (search) {
    filter.$or = [
      { requestNumber: { $regex: search, $options: "i" } },
      { "customer.name": { $regex: search, $options: "i" } },
    ];
  }

  const allRequests = await requests
    .find(filter)
    .sort({ createdAt: -1 })
    .toArray();

  return allRequests;
};

const getRequestById = async (id) => {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid request ID!");
  }

  const requests = getRequestCollection();

  const request = await requests.findOne({
    _id: new ObjectId(id),
  });

  if (!request) {
    throw new Error("Request not found!");
  }

  return request;
};

export { getAllRequests, getRequestById };