import { Router } from "express";
import * as storeApplicationController from "./store-application.controller";
import { validate } from "../../core/middleware/validate.middleware";
import { authMiddleware } from "../../core/middleware/auth.middleware";
import {
    createStoreApplicationSchema,
    updateStoreApplicationSchema,
} from "./store-application.validation";

const router = Router();

router.post(
    "/",
    authMiddleware,
    validate(createStoreApplicationSchema),
    storeApplicationController.createStoreApplication
);

router.get(
    "/me",
    authMiddleware,
    storeApplicationController.getMyStoreApplications
);

router.get(
    "/me/:id",
    authMiddleware,
    storeApplicationController.getMyStoreApplicationById
);

router.patch(
    "/:id",
    authMiddleware,
    validate(updateStoreApplicationSchema),
    storeApplicationController.updateMyStoreApplication
);

router.post(
    "/:id/submit",
    authMiddleware,
    storeApplicationController.submitMyStoreApplication
);

export default router;