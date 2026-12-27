
import { getDB } from "../../../config/db.js";

const getRequestCollection = () => {
  const db = getDB();

  return db.collection("requests");
};

export { getRequestCollection };
