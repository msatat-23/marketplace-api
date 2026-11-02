import { Router } from "express";
import { authMiddleware } from "../../core/middleware/auth.middleware";
import { adminMiddleware } from "../../core/middleware/admin.middleware";
import { validate } from "../../core/middleware/validate.middleware";
import * as adminCategoryAttributeController from "./admin-category-attribute.controller";
import {
    createAdminCategoryAttributeSchema,
    toggleAdminCategoryAttributeActiveSchema,
    updateAdminCategoryAttributeSchema,
} from "./admin-category-attribute.validation";

const router = Router();

router.get(
    "/categories/:categoryId/attributes",
    authMiddleware,
    adminMiddleware,
    adminCategoryAttributeController.listCategoryAttributes
);

router.get(
    "/categories/:categoryId/attributes/summary",
    authMiddleware,
    adminMiddleware,
    adminCategoryAttributeController.getCategoryAttributesSummary
);

router.get(
    "/category-attributes/:id",
    authMiddleware,
    adminMiddleware,
    adminCategoryAttributeController.getCategoryAttributeById
);

router.post(
    "/category-attributes",
    authMiddleware,
    adminMiddleware,
    validate(createAdminCategoryAttributeSchema),
    adminCategoryAttributeController.createCategoryAttribute
);

router.patch(
    "/category-attributes/:id",
    authMiddleware,
    adminMiddleware,
    validate(updateAdminCategoryAttributeSchema),
    adminCategoryAttributeController.updateCategoryAttribute
);

router.patch(
    "/category-attributes/:id/active",
    authMiddleware,
    adminMiddleware,
    validate(toggleAdminCategoryAttributeActiveSchema),
    adminCategoryAttributeController.toggleCategoryAttributeActive
);

export default router;