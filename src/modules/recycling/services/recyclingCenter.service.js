import { getRecyclingCenterCollection } from "../models/recyclingCenter.model.js";

const getActiveRecyclingCenters = async () => {
  const collection = getRecyclingCenterCollection();

  const centers = await collection
    .find({ status: "ACTIVE" })
    .sort({ name: 1 })
    .toArray();

  return centers;
};

export { getActiveRecyclingCenters };