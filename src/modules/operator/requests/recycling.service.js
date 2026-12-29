import { ObjectId } from "mongodb";
import { getRequestCollection } from "../../customer/models/request.model.js";
import { getRecyclingCenterCollection } from "../../recycling/models/recyclingCenter.model.js";

const saveRecyclingData = async (
  requestId,
  authenticatedUser,
  recyclingData
) => {
  if (!ObjectId.isValid(requestId)) {
    throw new Error("Invalid request ID!");
  }

  if (!ObjectId.isValid(authenticatedUser.id)) {
    throw new Error("Invalid Operator ID!");
  }

  const {
    categories,
    recyclingNotes,
    recyclingCenterId,
  } = recyclingData;

  if (!Array.isArray(categories) || categories.length === 0) {
    throw new Error("Recycling information is required!");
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

  if (request.status !== "PAID" || request.paymentStatus !== "PAID") {
    throw new Error(
      "Recycling can only be recorded after successful payment!"
    );
  }

  // Optional Recycling Center validation
  let recyclingCenter = null;

  if (recyclingCenterId) {
    if (!ObjectId.isValid(recyclingCenterId)) {
      throw new Error("Invalid Recycling Center ID!");
    }

    const centersCollection = getRecyclingCenterCollection();

    const center = await centersCollection.findOne({
      _id: new ObjectId(recyclingCenterId),
      status: "ACTIVE",
    });

    if (!center) {
      throw new Error("Selected Recycling Center not found or inactive!");
    }

    recyclingCenter = {
      centerId: center._id,
      name: center.name,
      location: center.location,
    };
  }

  if (
    !Array.isArray(request.categories) ||
    request.categories.length !== categories.length
  ) {
    throw new Error("Invalid category information!");
  }

  const updatedCategories = request.categories.map((savedCategory) => {
    const submittedCategory = categories.find(
      (category) =>
        String(category.categoryId) === String(savedCategory.categoryId)
    );

    if (!submittedCategory) {
      throw new Error("Category information does not match!");
    }

    const actualWeight = Number(savedCategory.actualWeight);
    const recyclableWeight = Number(
      submittedCategory.recyclableWeight
    );
    const nonRecyclableWeight = Number(
      submittedCategory.nonRecyclableWeight
    );

    const processingStatus = submittedCategory.processingStatus;

    if (
      !Number.isFinite(actualWeight) ||
      !Number.isFinite(recyclableWeight) ||
      !Number.isFinite(nonRecyclableWeight)
    ) {
      throw new Error("Please enter valid recycling weights!");
    }

    if (recyclableWeight < 0 || nonRecyclableWeight < 0) {
      throw new Error("Recycling weights cannot be negative!");
    }

    if (
      Math.abs(
        recyclableWeight + nonRecyclableWeight - actualWeight
      ) > 0.01
    ) {
      throw new Error(
        "Recyclable and non-recyclable weights must equal actual weight!"
      );
    }

    if (!["PENDING", "PROCESSED"].includes(processingStatus)) {
      throw new Error("Invalid recycling processing status!");
    }

    return {
      ...savedCategory,
      recyclableWeight,
      nonRecyclableWeight,
      recyclingStatus: processingStatus,
    };
  });

  const allProcessed = updatedCategories.every(
    (category) => category.recyclingStatus === "PROCESSED"
  );

  const result = await requestsCollection.updateOne(
    {
      ...filter,
      status: "PAID",
      paymentStatus: "PAID",
    },
    {
      $set: {
        categories: updatedCategories,
        recyclingCenter,
        recyclingNotes: recyclingNotes?.trim() || "",
        recyclingStatus: allProcessed ? "PROCESSED" : "PENDING",
        status: allProcessed ? "COMPLETED" : "PAID",
        recycledAt: new Date(),
        updatedAt: new Date(),
      },
    }
  );

  if (result.modifiedCount !== 1) {
    throw new Error("Recycling information could not be saved!");
  }

  return await requestsCollection.findOne(filter);
};

export { saveRecyclingData };