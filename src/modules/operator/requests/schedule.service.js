
import { ObjectId } from "mongodb";
import { getRequestCollection } from "../../customer/models/request.model.js";
import { createNotification } from "../../notifications/services/notification.service.js";

const schedulePickup = async (requestId, authenticatedUser, scheduleData) => {
  if (!ObjectId.isValid(requestId)) {
    throw new Error("Invalid request ID!");
  }

  if (!ObjectId.isValid(authenticatedUser.id)) {
    throw new Error("Invalid Operator ID!");
  }

  const { scheduledDate, scheduledTime } = scheduleData;

  if (!scheduledDate || !scheduledTime) {
    throw new Error("Pickup date and time are required!");
  }

  if (Number.isNaN(new Date(scheduledDate).getTime())) {
    throw new Error("Invalid pickup date!");
  }

  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(scheduledTime)) {
    throw new Error("Invalid pickup time!");
  }

  const requestsCollection = getRequestCollection();

  const filter = {
    _id: new ObjectId(requestId),
    "operator.userId": new ObjectId(authenticatedUser.id),
  };

  const request = await requestsCollection.findOne(filter);

  if (!request) {
    throw new Error("Assigned request not found!");
  }

  if (request.status !== "APPROVED") {
    throw new Error("Only approved requests can be scheduled!");
  }

  const result = await requestsCollection.updateOne(
    {
      ...filter,
      status: "APPROVED",
    },
    {
      $set: {
        status: "SCHEDULED",
        scheduledDate,
        scheduledTime,
        updatedAt: new Date(),
      },
    }
  );

  if (result.modifiedCount !== 1) {
    throw new Error("Request could not be scheduled. Please try again!");
  }

  // Notify Customer
  try {
    if (request.customer?.email) {
      await createNotification({
        userEmail: request.customer.email,
        title: "Pickup Scheduled",
        message: `Your pickup request ${request.requestNumber} has been scheduled for ${scheduledDate} at ${scheduledTime}.`,
        type: "SUCCESS",
      });
    }
  } catch (notificationError) {
    console.error("Schedule notification error:", notificationError);
  }

  return await requestsCollection.findOne(filter);
};

export { schedulePickup };
