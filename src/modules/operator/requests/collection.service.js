
import { ObjectId } from "mongodb";
import { getRequestCollection } from "../../customer/models/request.model.js";
import { createNotification } from "../../notifications/services/notification.service.js";

const collectRequest = async (requestId, authenticatedUser, collectionData) => {
  if (!ObjectId.isValid(requestId)) {
    throw new Error("Invalid request ID!");
  }

  if (!ObjectId.isValid(authenticatedUser.id)) {
    throw new Error("Invalid Operator ID!");
  }

  const { categories, collectionNotes } = collectionData;

  if (!Array.isArray(categories) || categories.length === 0) {
    throw new Error("Actual weight information is required!");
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

  if (request.status !== "SCHEDULED") {
    throw new Error("Only scheduled requests can be collected!");
  }

  if (
    !Array.isArray(request.categories) ||
    request.categories.length !== categories.length
  ) {
    throw new Error("Invalid category information!");
  }

  let actualTotalWeight = 0;
  let finalFee = 0;

  const updatedCategories = request.categories.map((savedCategory) => {
    const submittedCategory = categories.find(
      (category) =>
        String(category.categoryId) === String(savedCategory.categoryId)
    );

    if (!submittedCategory) {
      throw new Error("Category information does not match!");
    }

    const actualWeight = Number(submittedCategory.actualWeight);
    const pricePerKg = Number(savedCategory.pricePerKg);

    if (!Number.isFinite(actualWeight) || actualWeight <= 0) {
      throw new Error("Actual weight must be greater than zero!");
    }

    if (!Number.isFinite(pricePerKg) || pricePerKg < 0) {
      throw new Error("Invalid saved unit price!");
    }

    const categoryFinalFee = actualWeight * pricePerKg;

    actualTotalWeight += actualWeight;
    finalFee += categoryFinalFee;

    return {
      ...savedCategory,
      actualWeight,
      finalFee: Number(categoryFinalFee.toFixed(2)),
    };
  });

  const result = await requestsCollection.updateOne(
    { ...filter, status: "SCHEDULED" },
    {
      $set: {
        categories: updatedCategories,
        actualTotalWeight,
        finalFee: Number(finalFee.toFixed(2)),
        collectionNotes: collectionNotes?.trim() || "",
        collectedAt: new Date(),
        status: "AWAITING_PAYMENT",
        updatedAt: new Date(),
      },
    }
  );

  if (result.modifiedCount !== 1) {
    throw new Error("Collection could not be saved. Please try again!");
  }

  // Notify Customer
  try {
    if (request.customer?.email) {
      await createNotification({
        userEmail: request.customer.email,
        title: "Waste Collected",
        message: `Your waste collection for request ${request.requestNumber} has been completed. Final fee: ${Number(finalFee.toFixed(2))}.`,
        type: "SUCCESS",
      });
    }
  } catch (notificationError) {
    console.error("Collection notification error:", notificationError);
  }

  return await requestsCollection.findOne(filter);
};

export { collectRequest };
