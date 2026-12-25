import { getAreaCollection } from "./area.model.js";

const createArea = async (areaData) => {
  const collection = getAreaCollection();

  const area = {
    ...areaData,
    status: "Active",
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const result = await collection.insertOne(area);

  return {
    _id: result.insertedId,
    ...area,
  };
};

const getAllAreas = async () => {
  const collection = getAreaCollection();

  return await collection.find({}).sort({ createdAt: -1 }).toArray();
};

const getAreaById = async (id) => {
  const { ObjectId } = await import("mongodb");

  const collection = getAreaCollection();

  return await collection.findOne({
    _id: new ObjectId(id),
  });
};

const updateArea = async (id, updateData) => {
  const { ObjectId } = await import("mongodb");

  const collection = getAreaCollection();

  const result = await collection.updateOne(
    { _id: new ObjectId(id) },
    {
      $set: {
        ...updateData,
        updatedAt: new Date(),
      },
    }
  );

  return result;
};

const deleteArea = async (id) => {
  const { ObjectId } = await import("mongodb");

  const collection = getAreaCollection();

  return await collection.deleteOne({
    _id: new ObjectId(id),
  });
};

export {
  createArea,
  getAllAreas,
  getAreaById,
  updateArea,
  deleteArea,
};