import { Router } from "express";
import { authMiddleware } from "../../core/middleware/auth.middleware";
import { adminMiddleware } from "../../core/middleware/admin.middleware";
import { validate } from "../../core/middleware/validate.middleware";
import * as adminCategoryController from "./admin-category.controller";
import {
    createAdminCategorySchema,
    toggleAdminCategoryActiveSchema,
    updateAdminCategorySchema,
} from "./admin-category.validation";

const router = Router();

router.get(
    "/",
    authMiddleware,
    adminMiddleware,
    adminCategoryController.listCategories
);

router.get(
    "/options",
    authMiddleware,
    adminMiddleware,
    adminCategoryController.searchCategoryOptions);

router.get(
    "/summary",
    authMiddleware,
    adminMiddleware,
    adminCategoryController.getCategoriesSummary
);

router.get(
    "/:id",
    authMiddleware,
    adminMiddleware,
    adminCategoryController.getCategoryById
);

router.post(
    "/",
    authMiddleware,
    adminMiddleware,
    validate(createAdminCategorySchema),
    adminCategoryController.createCategory
);

router.patch(
    "/:id",
    authMiddleware,
    adminMiddleware,
    validate(updateAdminCategorySchema),
    adminCategoryController.updateCategory
);

router.patch(
    "/:id/active",
    authMiddleware,
    adminMiddleware,
    validate(toggleAdminCategoryActiveSchema),
    adminCategoryController.toggleCategoryActive
);

export default router;