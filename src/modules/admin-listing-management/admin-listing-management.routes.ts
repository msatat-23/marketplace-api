import { Router } from "express";
import { authMiddleware } from "../../core/middleware/auth.middleware";
import { adminMiddleware } from "../../core/middleware/admin.middleware";
import { validate } from "../../core/middleware/validate.middleware";
import * as adminListingManagementController from "./admin-listing-management.controller";
import {
    approveListingSchema,
    rejectListingSchema,
} from "./admin-listing-management.validation";

const router = Router();

router.get(
    "/",
    authMiddleware,
    adminMiddleware,
    adminListingManagementController.listListings
);

router.get(
    "/summary",
    authMiddleware,
    adminMiddleware,
    adminListingManagementController.getListingsSummary
);

router.get(
    "/:id",
    authMiddleware,
    adminMiddleware,
    adminListingManagementController.getListingById
);

router.patch(
    "/:id/approve",
    authMiddleware,
    adminMiddleware,
    validate(approveListingSchema),
    adminListingManagementController.approveListing
);

router.patch(
    "/:id/reject",
    authMiddleware,
    adminMiddleware,
    validate(rejectListingSchema),
    adminListingManagementController.rejectListing
);

export default router;