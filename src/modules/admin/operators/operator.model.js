import { getDB } from "../../../config/db.js";

const getOperatorCollection = () => {
  const db = getDB();

  return db.collection("user");
};

export { getOperatorCollection };