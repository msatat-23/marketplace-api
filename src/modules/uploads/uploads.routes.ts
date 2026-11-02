import { Router } from "express";
import { authMiddleware } from "../../core/middleware/auth.middleware";
import { validate } from "../../core/middleware/validate.middleware";
import * as uploadsController from "./uploads.controller";
import {
    confirmUploadSchema,
    deleteCategoryIconSchema,
    signUploadSchema,
} from "./uploads.validation";

const router = Router();

router.post(
    "/sign",
    authMiddleware,
    validate(signUploadSchema),
    uploadsController.signUpload
);

router.post(
    "/confirm",
    authMiddleware,
    validate(confirmUploadSchema),
    uploadsController.confirmUpload
);

router.delete(
    "/:categoryId/icon",
    authMiddleware,
    uploadsController.deleteCategoryIconController,
);


export default router;