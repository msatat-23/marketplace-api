import { Router } from "express";
import { authMiddleware } from "../../core/middleware/auth.middleware";
import { adminMiddleware } from "../../core/middleware/admin.middleware";
import { validate } from "../../core/middleware/validate.middleware";
import * as adminUserController from "./dashboard-users.controller";
import {
    updateUserRoleSchema,
    updateUserStatusSchema,
} from "./dashboard-users.validation";

const router = Router();

router.get(
    "/",
    authMiddleware,
    adminMiddleware,
    adminUserController.listUsers
);

router.get(
    "/summary",
    authMiddleware,
    adminMiddleware,
    adminUserController.getUsersSummary
);

router.get(
    "/:id",
    authMiddleware,
    adminMiddleware,
    adminUserController.getUserById
);

router.patch(
    "/:id/status",
    authMiddleware,
    adminMiddleware,
    validate(updateUserStatusSchema),
    adminUserController.updateUserStatus
);

router.patch(
    "/:id/role",
    authMiddleware,
    adminMiddleware,
    validate(updateUserRoleSchema),
    adminUserController.updateUserRole
);

export default router;