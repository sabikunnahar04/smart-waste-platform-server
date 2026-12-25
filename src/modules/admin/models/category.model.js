import { getDB } from "../../../config/db.js";

const getCategoryCollection = () => {
  const db = getDB();

  return db.collection("categories");
};

export { getCategoryCollection };