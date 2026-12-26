import { ObjectId } from "mongodb";
import { getCategoryCollection } from "../models/category.model.js";


const createCategory = async (categoryData) => {
  const categories = getCategoryCollection();

  const newCategory = {
    name: categoryData.name.trim(),
    description: categoryData.description.trim(),
    image: categoryData.image,
    pricePerKg: Number(categoryData.pricePerKg),
    isActive: categoryData.isActive,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const result = await categories.insertOne(newCategory);

  return await categories.findOne({
    _id: result.insertedId,
  });
};


const getAllCategories = async () => {
  const categories = getCategoryCollection();

  return await categories
    .find({})
    .sort({ createdAt: -1 })
    .toArray();
};

const getActiveCategories = async () => {
  const categories = getCategoryCollection();

  return await categories
    .find({ isActive: true })
    .sort({ createdAt: -1 })
    .toArray();
};


const getCategoryById = async (id) => {
  const categories = getCategoryCollection();

  return await categories.findOne({
    _id: new ObjectId(id),
  });
};


const updateCategory = async (id, updateData) => {
  const categories = getCategoryCollection();

  const allowedFields = [
    "name",
    "description",
    "image",
    "pricePerKg",
    "isActive",
  ];

  const updatedData = {};

  for (const field of allowedFields) {
    if (updateData[field] !== undefined) {
      updatedData[field] = updateData[field];
    }
  }

  if (updatedData.name !== undefined) {
    updatedData.name = updatedData.name.trim();
  }

  if (updatedData.description !== undefined) {
    updatedData.description = updatedData.description.trim();
  }

  if (updatedData.pricePerKg !== undefined) {
    updatedData.pricePerKg = Number(updatedData.pricePerKg);
  }

  updatedData.updatedAt = new Date();

  await categories.updateOne(
    { _id: new ObjectId(id) },
    { $set: updatedData }
  );

  return await getCategoryById(id);
};


const deleteCategory = async (id) => {
  const categories = getCategoryCollection();

  const result = await categories.deleteOne({
    _id: new ObjectId(id),
  });

  return result.deletedCount > 0;
};

export {
  createCategory,
  getAllCategories,
   getActiveCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
};