import { Router } from "express";
import * as storeController from "./store.controller";
import { authMiddleware } from "../../core/middleware/auth.middleware";
import { validate } from "../../core/middleware/validate.middleware";
import { updateStoreSchema } from "./store.validation";

const router = Router();

router.get(
    "/me",
    authMiddleware,
    storeController.getMyStores
);

router.get(
    "/:id",
    authMiddleware,
    storeController.getMyStoreById
);

router.patch(
    "/:id",
    authMiddleware,
    validate(updateStoreSchema),
    storeController.updateMyStore
);

router.delete(
    "/:id",
    authMiddleware,
    storeController.deleteMyStore
);

export default router;