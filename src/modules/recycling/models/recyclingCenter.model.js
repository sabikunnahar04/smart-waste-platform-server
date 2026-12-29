import { getDB } from "../../../config/db.js";

const getRecyclingCenterCollection = () => {
  const db = getDB();

  return db.collection("recyclingCenters");
};

export { getRecyclingCenterCollection };