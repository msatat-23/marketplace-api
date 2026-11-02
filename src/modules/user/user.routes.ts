import { Router } from "express";
import { authMiddleware } from "../../core/middleware/auth.middleware";
import { validate } from "../../core/middleware/validate.middleware";
import * as userController from "./user.controller";
import {
    requestPhoneChangeSchema,
    updateProfileSchema,
    verifyPhoneChangeSchema,
} from "./user.validation";

const router = Router();

router.get(
    "/me",
    authMiddleware,
    userController.getMe
);

router.patch(
    "/me",
    authMiddleware,
    validate(updateProfileSchema),
    userController.updateMe
);

router.post(
    "/me/change-phone/request",
    authMiddleware,
    validate(requestPhoneChangeSchema),
    userController.requestPhoneChange
);

router.post(
    "/me/change-phone/verify",
    authMiddleware,
    validate(verifyPhoneChangeSchema),
    userController.verifyPhoneChange
);

router.delete(
    "/me",
    authMiddleware,
    userController.deleteMyAccount
);

router.post(
    "/me/change-phone/resend",
    authMiddleware,
    validate(requestPhoneChangeSchema),
    userController.resendPhoneChangeCode
);

export default router;