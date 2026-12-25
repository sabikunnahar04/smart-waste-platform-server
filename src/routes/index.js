import express from "express";

import categoryRoutes from "../modules/admin/routes/category.routes.js";
import dashboardRoutes from "../modules/admin/dashboard/dashboard.routes.js";
import areaRoutes from "../modules/admin/areas/area.routes.js";

const router = express.Router();

router.use("/admin/categories", categoryRoutes);
router.use("/admin/dashboard", dashboardRoutes);
router.use("/admin/areas", areaRoutes);

export default router;