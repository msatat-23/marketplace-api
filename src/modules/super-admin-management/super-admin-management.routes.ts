import { Router } from "express";
import { authMiddleware } from "../../core/middleware/auth.middleware";
import { validate } from "../../core/middleware/validate.middleware";
import { superAdminMiddleware } from "../../core/middleware/super-admin.middleware";
import * as superAdminManagementController from "./super-admin-management.controller";
import { createAdminSchema } from "./super-admin-management.validation";

const router = Router();

router.post(
    "/admins",
    authMiddleware,
    superAdminMiddleware,
    validate(createAdminSchema),
    superAdminManagementController.createAdmin
);

export default router;