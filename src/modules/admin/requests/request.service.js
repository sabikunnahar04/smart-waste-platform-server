
import { ObjectId } from "mongodb";
import { getRequestCollection } from "./request.model.js";
import { getOperatorCollection } from "../operators/operator.model.js";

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

  return await requests
    .find(filter)
    .sort({ createdAt: -1 })
    .toArray();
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

const approveRequest = async (requestId, operatorId) => {
  if (!ObjectId.isValid(requestId)) {
    throw new Error("Invalid request ID!");
  }

  if (!ObjectId.isValid(operatorId)) {
    throw new Error("Invalid operator ID!");
  }

  const requests = getRequestCollection();
  const operators = getOperatorCollection();

  const request = await requests.findOne({
    _id: new ObjectId(requestId),
  });

  if (!request) {
    throw new Error("Request not found!");
  }

  if (request.status !== "REQUESTED") {
    throw new Error("Only requested requests can be approved!");
  }

  const operator = await operators.findOne({
    _id: new ObjectId(operatorId),
    role: "Operator",
    isActive: true,
  });

  if (!operator) {
    throw new Error("Active operator not found!");
  }

  await requests.updateOne(
    {
      _id: request._id,
      status: "REQUESTED",
    },
    {
      $set: {
        status: "APPROVED",
        operator: {
          userId: operator._id,
          name: operator.name,
          email: operator.email,
          phone: operator.phone || "",
        },
        updatedAt: new Date(),
      },
    }
  );

  return await requests.findOne({ _id: request._id });
};

const rejectRequest = async (requestId, reason) => {
  if (!ObjectId.isValid(requestId)) {
    throw new Error("Invalid request ID!");
  }

  if (!reason || !reason.trim()) {
    throw new Error("Rejection reason is required!");
  }

  const requests = getRequestCollection();

  const request = await requests.findOne({
    _id: new ObjectId(requestId),
  });

  if (!request) {
    throw new Error("Request not found!");
  }

  if (request.status !== "REQUESTED") {
    throw new Error("Only requested requests can be rejected!");
  }

  await requests.updateOne(
    {
      _id: request._id,
      status: "REQUESTED",
    },
    {
      $set: {
        status: "REJECTED",
        rejectionReason: reason.trim(),
        updatedAt: new Date(),
      },
    }
  );

  return await requests.findOne({ _id: request._id });
};

export {
  getAllRequests,
  getRequestById,
  approveRequest,
  rejectRequest,
};
