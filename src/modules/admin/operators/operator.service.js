import { createAuth } from "../../../config/auth.js";
import { getOperatorCollection } from "./operator.model.js";


const createOperator = async (operatorData) => {
  const auth = createAuth();

  const result = await auth.api.signUpEmail({
    body: {
      name: operatorData.name,
      email: operatorData.email,
      password: operatorData.password,
      phone: operatorData.phone,
    },
  });

  const collection = getOperatorCollection();

  await collection.updateOne(
  { email: result.user.email },
  {
    $set: {
      role: "Operator",
      isActive: true,
    },
  }
);
  return {
    ...result.user,
    role: "Operator",
    isActive: true,
  };
};


const getAllOperators = async () => {
  const collection = getOperatorCollection();

  return await collection
    .find({ role: "Operator" })
    .sort({ createdAt: -1 })
    .toArray();
};


const getOperatorById = async (id) => {
  const { ObjectId } = await import("mongodb");

  const collection = getOperatorCollection();

  return await collection.findOne({
    _id: new ObjectId(id),
    role: "Operator",
  });
};


const updateOperator = async (id, updateData) => {
  const { ObjectId } = await import("mongodb");

  const collection = getOperatorCollection();

  return await collection.updateOne(
    {
      _id: new ObjectId(id),
      role: "Operator",
    },
    {
      $set: {
        ...updateData,
        updatedAt: new Date(),
      },
    }
  );
};


const updateOperatorStatus = async (id, isActive) => {
  const { ObjectId } = await import("mongodb");

  const collection = getOperatorCollection();

  return await collection.updateOne(
    {
      _id: new ObjectId(id),
      role: "Operator",
    },
    {
      $set: {
        isActive,
        updatedAt: new Date(),
      },
    }
  );
};

export {
  createOperator,
  getAllOperators,
  getOperatorById,
  updateOperator,
  updateOperatorStatus,
};