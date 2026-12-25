import { getDB } from "../../../config/db.js";

const getAreaCollection = () => {
  const db = getDB();

  return db.collection("areas");
};

export { getAreaCollection };