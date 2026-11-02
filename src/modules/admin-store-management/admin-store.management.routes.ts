import { Router } from "express";
import { authMiddleware } from "../../core/middleware/auth.middleware";
import { adminMiddleware } from "../../core/middleware/admin.middleware";
import { validate } from "../../core/middleware/validate.middleware";
import * as adminStoreManagementController from "./admin-store-management.controller";
import {
    updateStoreStatusSchema,
    updateStoreVerificationSchema,
} from "./admin-store-management.validation";

const router = Router();

router.get(
    "/",
    authMiddleware,
    adminMiddleware,
    adminStoreManagementController.listStores
);

router.get(
    "/summary",
    authMiddleware,
    adminMiddleware,
    adminStoreManagementController.getStoresSummary
);

router.get(
    "/:id",
    authMiddleware,
    adminMiddleware,
    adminStoreManagementController.getStoreById
);

router.patch(
    "/:id/status",
    authMiddleware,
    adminMiddleware,
    validate(updateStoreStatusSchema),
    adminStoreManagementController.updateStoreStatus
);

router.patch(
    "/:id/verification",
    authMiddleware,
    adminMiddleware,
    validate(updateStoreVerificationSchema),
    adminStoreManagementController.updateStoreVerification
);

export default router;