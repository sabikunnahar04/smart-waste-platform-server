import express from "express";

import categoryRoutes from "../modules/admin/routes/category.routes.js";

const router = express.Router();

router.use("/admin/categories", categoryRoutes);

export default router;