
import express from "express";

import categoryRoutes from "../modules/admin/routes/category.routes.js";
import dashboardRoutes from "../modules/admin/dashboard/dashboard.routes.js";
import areaRoutes from "../modules/admin/areas/area.routes.js";
import operatorRoutes from "../modules/admin/operators/operator.routes.js";
import adminRequestRoutes from "../modules/admin/requests/request.routes.js";

import requestRoutes from "../modules/customer/routes/request.routes.js";
import customerRoutes from "../modules/customer/customer.routes.js";
import operatorDashboardRoutes from "../modules/operator/dashboard/dashboard.routes.js";
import operatorRequestRoutes from "../modules/operator/requests/request.routes.js";
import paymentRoutes from "../modules/customer/routes/payment.routes.js";

import recyclingCenterRoutes from "../modules/recycling/routes/recyclingCenter.routes.js";

import aiRoutes from "../modules/ai/routes/ai.routes.js";
import notificationRoutes from "../modules/notifications/routes/notification.routes.js";
import customerProfileRoutes from "../modules/customer/profile.routes.js";

const router = express.Router();

router.use("/admin/categories", categoryRoutes);
router.use("/admin/dashboard", dashboardRoutes);
router.use("/admin/areas", areaRoutes);
router.use("/admin/operators", operatorRoutes);
router.use("/admin/requests", adminRequestRoutes);
router.use("/customer", customerProfileRoutes);
router.use("/customer", customerRoutes);
router.use("/customer/requests", requestRoutes);
router.use("/operator/dashboard", operatorDashboardRoutes);
router.use("/operator/requests", operatorRequestRoutes);
router.use("/customer/payments", paymentRoutes);

router.use("/operator/recycling-centers", recyclingCenterRoutes);

router.use("/ai", aiRoutes);
router.use("/notifications", notificationRoutes);

export default router;
