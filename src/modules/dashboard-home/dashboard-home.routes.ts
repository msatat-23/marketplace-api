import { Router } from "express";
import * as dashboardHomeController from "./dashboard-home.controller";
import { authMiddleware } from "../../core/middleware/auth.middleware";
import { adminMiddleware } from "../../core/middleware/admin.middleware";

const router = Router();

router.get(
    "/",
    authMiddleware,
    adminMiddleware,
    dashboardHomeController.getDashboardHome
);

export default router;