import { Router } from "express";
import { authMiddleware } from "../../core/middleware/auth.middleware";
import { adminMiddleware } from "../../core/middleware/admin.middleware";
import { validate } from "../../core/middleware/validate.middleware";
import * as controller from "./category-attribute-option.controller";
import {
    createCategoryAttributeOptionSchema,
    updateCategoryAttributeOptionSchema,
} from "./category-attribute-option.validation";

const router = Router();

router.get(
    "/attributes/:attributeId/options",
    authMiddleware,
    adminMiddleware,
    controller.listOptions
);

router.get(
    "/attributes/:attributeId/options/summary",
    authMiddleware,
    adminMiddleware,
    controller.getOptionsSummary
);

router.post(
    "/attributes/:attributeId/options",
    authMiddleware,
    adminMiddleware,
    validate(createCategoryAttributeOptionSchema),
    controller.createOption
);

router.patch(
    "/attribute-options/:id",
    authMiddleware,
    adminMiddleware,
    validate(updateCategoryAttributeOptionSchema),
    controller.updateOption
);

router.delete(
    "/attribute-options/:id",
    authMiddleware,
    adminMiddleware,
    controller.deleteOption
);

export default router;