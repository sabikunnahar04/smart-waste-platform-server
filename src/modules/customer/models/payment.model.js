import { getDB } from "../../../config/db.js";

const getPaymentCollection = () => {
  const db = getDB();
  return db.collection("payments");
};

export { getPaymentCollection };