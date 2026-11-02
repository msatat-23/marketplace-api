import { Router } from "express";
import * as categoryController from "./category.controller";
import { authMiddleware } from "../../core/middleware/auth.middleware";
import { adminMiddleware } from "../../core/middleware/admin.middleware";
import { validate } from "../../core/middleware/validate.middleware";
import {
    createCategorySchema,
    updateCategorySchema,
} from "./category.validation";

const router = Router();

router.get("/top", categoryController.listTopCategories);
router.get("/root", categoryController.listRootCategories);
router.get("/:id/children", categoryController.listCategoryChildren);
router.get("/:id/tree-node", categoryController.getCategoryTreeNodeById);
router.get("/:id", categoryController.getCategoryById);

router.post(
    "/",
    authMiddleware,
    adminMiddleware,
    validate(createCategorySchema),
    categoryController.createCategory
);

router.patch(
    "/:id",
    authMiddleware,
    adminMiddleware,
    validate(updateCategorySchema),
    categoryController.updateCategory
);

router.delete(
    "/:id",
    authMiddleware,
    adminMiddleware,
    categoryController.deleteCategory
);

export default router;