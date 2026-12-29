import { ObjectId } from "mongodb";
import { getNotificationCollection } from "../models/notification.model.js";

// Create Notification
const createNotification = async (notificationData) => {
  const notificationCollection = getNotificationCollection();

  const notification = {
    userEmail: notificationData.userEmail,
    title: notificationData.title,
    message: notificationData.message,
    type: notificationData.type || "INFO",
    isRead: false,
    createdAt: new Date(),
  };

  const result = await notificationCollection.insertOne(notification);

  return {
    ...notification,
    _id: result.insertedId,
  };
};

// Get User Notifications
const getUserNotifications = async (userEmail) => {
  const notificationCollection = getNotificationCollection();

  return await notificationCollection
    .find({ userEmail })
    .sort({ createdAt: -1 })
    .toArray();
};

// Mark Notification as Read
const markNotificationAsRead = async (notificationId, userEmail) => {
  if (!ObjectId.isValid(notificationId)) {
    throw new Error("Invalid notification ID!");
  }

  const notificationCollection = getNotificationCollection();

  const result = await notificationCollection.updateOne(
    {
      _id: new ObjectId(notificationId),
      userEmail,
    },
    {
      $set: { isRead: true },
    }
  );

  if (result.matchedCount === 0) {
    throw new Error("Notification not found!");
  }

  return result;
};

export {
  createNotification,
  getUserNotifications,
  markNotificationAsRead,
};