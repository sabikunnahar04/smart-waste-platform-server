
import { ObjectId } from "mongodb";
import { randomBytes } from "crypto";

import { getRequestCollection } from "../models/request.model.js";
import { getCategoryCollection } from "../../../modules/admin/models/category.model.js";
import { getAreaCollection } from "../../../modules/admin/areas/area.model.js";
import { getDB } from "../../../config/db.js";
import { createNotification } from "../../notifications/services/notification.service.js";

const createRequest = async (requestData, authenticatedUser) => {
  const db = getDB();

  const users = db.collection("user");
  const requests = getRequestCollection();
  const categories = getCategoryCollection();
  const areas = getAreaCollection();

  const customer = await users.findOne({
    email: authenticatedUser.email,
    role: "Customer",
  });

  if (!customer) {
    throw new Error("Customer account not found!");
  }

  const {
    selectedCategories,
    pickupAddress,
    city,
    areaId,
    preferredDate,
    preferredTimeSlot,
    instructions,
    description,
    image,
  } = requestData;

  if (!Array.isArray(selectedCategories) || selectedCategories.length === 0) {
    throw new Error("Please select at least one waste category!");
  }

  if (
    !pickupAddress ||
    !city ||
    !areaId ||
    !preferredDate ||
    !preferredTimeSlot
  ) {
    throw new Error("Please provide all required pickup information!");
  }

  if (!ObjectId.isValid(areaId)) {
    throw new Error("Invalid area ID!");
  }

  const area = await areas.findOne({
    _id: new ObjectId(areaId),
    status: "Active",
  });

  if (!area) {
    throw new Error("Selected area is not available!");
  }

  const categorySnapshots = [];
  let estimatedTotalFee = 0;

  for (const item of selectedCategories) {
    if (!ObjectId.isValid(item.categoryId)) {
      throw new Error("Invalid category ID!");
    }

    const category = await categories.findOne({
      _id: new ObjectId(item.categoryId),
      isActive: true,
    });

    if (!category) {
      throw new Error("One or more selected categories are unavailable!");
    }

    const estimatedWeight = Number(item.estimatedWeight);

    if (!Number.isFinite(estimatedWeight) || estimatedWeight <= 0) {
      throw new Error("Estimated weight must be greater than zero!");
    }

    const pricePerKg = Number(category.pricePerKg);
    const estimatedFee = estimatedWeight * pricePerKg;

    categorySnapshots.push({
      categoryId: category._id,
      categoryName: category.name,
      pricePerKg,
      estimatedWeight,
      estimatedFee,
    });

    estimatedTotalFee += estimatedFee;
  }

  const requestNumber = `SW-${Date.now()}-${randomBytes(3)
    .toString("hex")
    .toUpperCase()}`;

  const newRequest = {
    requestNumber,

    customer: {
      userId: customer._id,
      name: customer.name,
      email: customer.email,
      phone: customer.phone || "",
    },

    categories: categorySnapshots,
    estimatedTotalFee,

    pickupAddress,
    city,

    area: {
      areaId: area._id,
      name: area.name,
    },

    preferredDate: new Date(preferredDate),
    preferredTimeSlot,

    instructions: instructions || "",
    description: description || "",
    image: image || "",

    status: "REQUESTED",
    paymentStatus: "UNPAID",

    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const result = await requests.insertOne(newRequest);

  const createdRequest = await requests.findOne({
    _id: result.insertedId,
  });

  // Customer Notification
  try {
    await createNotification({
      userEmail: customer.email,
      title: "Request Submitted",
      message: `Your pickup request ${requestNumber} has been submitted successfully.`,
      type: "SUCCESS",
    });
  } catch (error) {
    console.error("Customer Notification Error:", error.message);
  }

  // Admin Notification
  try {
    const admins = await users
      .find({ role: "Admin" })
      .project({ email: 1 })
      .toArray();

    for (const admin of admins) {
      if (admin.email) {
        await createNotification({
          userEmail: admin.email,
          title: "New Pickup Request",
          message: `A new pickup request ${requestNumber} has been submitted by ${customer.name}.`,
          type: "INFO",
        });
      }
    }
  } catch (error) {
    console.error("Admin Notification Error:", error.message);
  }

  return createdRequest;
};

const getMyRequests = async (authenticatedUser) => {
  const db = getDB();

  const users = db.collection("user");
  const requests = getRequestCollection();

  const customer = await users.findOne({
    email: authenticatedUser.email,
    role: "Customer",
  });

  if (!customer) {
    throw new Error("Customer account not found!");
  }

  const myRequests = await requests
    .find({
      "customer.userId": customer._id,
    })
    .sort({ createdAt: -1 })
    .toArray();

  return myRequests;
};

const getRequestById = async (requestId, authenticatedUser) => {
  if (!ObjectId.isValid(requestId)) {
    throw new Error("Invalid request ID!");
  }

  const db = getDB();

  const users = db.collection("user");
  const requests = getRequestCollection();

  const customer = await users.findOne({
    email: authenticatedUser.email,
    role: "Customer",
  });

  if (!customer) {
    throw new Error("Customer account not found!");
  }

  const request = await requests.findOne({
    _id: new ObjectId(requestId),
    "customer.userId": customer._id,
  });

  if (!request) {
    throw new Error("Request not found!");
  }

  return request;
};

const cancelRequest = async (requestId, authenticatedUser) => {
  if (!ObjectId.isValid(requestId)) {
    throw new Error("Invalid request ID!");
  }

  const db = getDB();

  const users = db.collection("user");
  const requests = getRequestCollection();

  const customer = await users.findOne({
    email: authenticatedUser.email,
    role: "Customer",
  });

  if (!customer) {
    throw new Error("Customer account not found!");
  }

  const request = await requests.findOne({
    _id: new ObjectId(requestId),
    "customer.userId": customer._id,
  });

  if (!request) {
    throw new Error("Request not found!");
  }

  const allowedStatuses = ["REQUESTED", "APPROVED", "SCHEDULED"];

  if (!allowedStatuses.includes(request.status)) {
    throw new Error("This request cannot be cancelled!");
  }

  await requests.updateOne(
    { _id: request._id },
    {
      $set: {
        status: "CANCELLED",
        updatedAt: new Date(),
      },
    }
  );

  return await requests.findOne({
    _id: request._id,
  });
};

export { createRequest, getMyRequests, getRequestById, cancelRequest };
