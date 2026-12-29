import {
  getUserNotifications,
  markNotificationAsRead,
} from "../services/notification.service.js";

// Get User Notifications
const getNotifications = async (req, res) => {
  try {
    const userEmail = req.user.email;

    if (!userEmail) {
      return res.status(401).json({
        success: false,
        message: "User email not found!",
      });
    }

    const notifications = await getUserNotifications(userEmail);

    res.status(200).json({
      success: true,
      message: "Notifications fetched successfully!",
      data: notifications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch notifications!",
    });
  }
};

// Mark Notification as Read
const readNotification = async (req, res) => {
  try {
    const userEmail = req.user.email;
    const { id } = req.params;

    if (!userEmail) {
      return res.status(401).json({
        success: false,
        message: "User email not found!",
      });
    }

    await markNotificationAsRead(id, userEmail);

    res.status(200).json({
      success: true,
      message: "Notification marked as read!",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to update notification!",
    });
  }
};

export { getNotifications, readNotification };