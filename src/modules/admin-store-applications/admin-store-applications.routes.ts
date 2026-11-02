import { Router } from "express";
import * as adminStoreController from "./admin-store-applications.controller";
import { authMiddleware } from "../../core/middleware/auth.middleware";
import { adminMiddleware } from "../../core/middleware/admin.middleware";
import { validate } from "../../core/middleware/validate.middleware";
import {
    rejectStoreApplicationSchema,
    requestStoreApplicationChangesSchema,
} from "./admin-store-applications.validation";

const router = Router();

router.get(
    "/store-applications",
    authMiddleware,
    adminMiddleware,
    adminStoreController.listStoreApplications
);

router.get(
    "/store-applications/summary",
    authMiddleware,
    adminMiddleware,
    adminStoreController.getStoreApplicationsSummary
);

router.get(
    "/store-applications/:id",
    authMiddleware,
    adminMiddleware,
    adminStoreController.getStoreApplicationById
);

router.patch(
    "/store-applications/:id/approve",
    authMiddleware,
    adminMiddleware,
    adminStoreController.approveStoreApplication
);

router.patch(
    "/store-applications/:id/reject",
    authMiddleware,
    adminMiddleware,
    validate(rejectStoreApplicationSchema),
    adminStoreController.rejectStoreApplication
);

router.patch(
    "/store-applications/:id/request-changes",
    authMiddleware,
    adminMiddleware,
    validate(requestStoreApplicationChangesSchema),
    adminStoreController.requestStoreApplicationChanges
);

export default router;