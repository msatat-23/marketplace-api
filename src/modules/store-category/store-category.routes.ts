import { Router } from "express";
import * as storeCategoryController from "./store-category.controller";
import { authMiddleware } from "../../core/middleware/auth.middleware";
import { validate } from "../../core/middleware/validate.middleware";
import {
    createStoreCategorySchema,
    updateStoreCategorySchema,
} from "./store-category.validation";

const router = Router();

/**
 * Public routes
 */
router.get(
    "/public/:storeId/categories/top",
    storeCategoryController.listPublicTopStoreCategories
);

router.get(
    "/public/:storeId/categories/:id/children",
    storeCategoryController.listPublicStoreCategoryChildren
);

router.get(
    "/public/:storeId/categories/:id",
    storeCategoryController.getPublicStoreCategoryById
);

/**
 * Owner routes
 */
router.get(
    "/:storeId/categories/top",
    authMiddleware,
    storeCategoryController.listTopStoreCategories
);

router.get(
    "/:storeId/categories/:id/children",
    authMiddleware,
    storeCategoryController.listStoreCategoryChildren
);

router.get(
    "/:storeId/categories/:id",
    authMiddleware,
    storeCategoryController.getStoreCategoryById
);

router.post(
    "/:storeId/categories",
    authMiddleware,
    validate(createStoreCategorySchema),
    storeCategoryController.createStoreCategory
);

router.patch(
    "/:storeId/categories/:id",
    authMiddleware,
    validate(updateStoreCategorySchema),
    storeCategoryController.updateStoreCategory
);

router.delete(
    "/:storeId/categories/:id",
    authMiddleware,
    storeCategoryController.deleteStoreCategory
);

export default router;