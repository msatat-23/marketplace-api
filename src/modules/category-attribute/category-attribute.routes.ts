import { Router } from "express";
import { authMiddleware } from "../../core/middleware/auth.middleware";
import { adminMiddleware } from "../../core/middleware/admin.middleware";
import { validate } from "../../core/middleware/validate.middleware";
import * as controller from "./category-attribute.controller";
import {
    createCategoryAttributeSchema,
    updateCategoryAttributeSchema,
} from "./category-attribute.validation";

const router = Router();

router.get("/categories/:categoryId/attributes", controller.listCategoryAttributes);
router.get("/store-categories/:storeCategoryId/attributes", controller.listStoreCategoryAttributes);
router.get("/attributes/:id", controller.getAttributeById);
router.get("/attributes/:id/reference-options", controller.getAttributeReferenceOptions);

router.post(
    "/attributes",
    authMiddleware,
    adminMiddleware,
    validate(createCategoryAttributeSchema),
    controller.createAttribute
);

router.patch(
    "/attributes/:id",
    authMiddleware,
    adminMiddleware,
    validate(updateCategoryAttributeSchema),
    controller.updateAttribute
);

router.delete(
    "/attributes/:id",
    authMiddleware,
    adminMiddleware,
    controller.deleteAttribute
);

export default router;