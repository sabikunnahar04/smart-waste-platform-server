import { getDB } from "../../../config/db.js";

const getNotificationCollection = () => {
  const db = getDB();

  return db.collection("notifications");
};

export { getNotificationCollection };