
import { ObjectId } from "mongodb";
import { getRequestCollection } from "../../customer/models/request.model.js";

const getAssignedRequestById = async (requestId, authenticatedUser) => {
  if (!ObjectId.isValid(requestId)) {
    throw new Error("Invalid request ID!");
  }

  if (!ObjectId.isValid(authenticatedUser.id)) {
    throw new Error("Invalid Operator ID!");
  }

  const requestsCollection = getRequestCollection();

  const request = await requestsCollection.findOne({
    _id: new ObjectId(requestId),
    "operator.userId": new ObjectId(authenticatedUser.id),
  });

  if (!request) {
    throw new Error("Assigned request not found!");
  }

  return request;
};

export { getAssignedRequestById };
