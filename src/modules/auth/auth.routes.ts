import { Router } from "express";
import * as authController from "./auth.controller";
import { validate } from "../../core/middleware/validate.middleware";
import {
    loginSchema,
    refreshTokenSchema,
    registerSchema,
    verifyPhoneSchema,
    forgotPasswordSchema,
    verifyResetCodeSchema,
    resetPasswordSchema,
    changePasswordSchema
} from "./auth.validation";
import { authMiddleware } from "../../core/middleware/auth.middleware";
import { resendVerificationCodeSchema } from "./auth.validation";

const router = Router();

router.post("/register", validate(registerSchema), authController.register);
router.post("/login", validate(loginSchema), authController.login);
router.get("/me", authMiddleware, authController.me);
router.post("/verify-phone", validate(verifyPhoneSchema), authController.verifyPhone);
router.post("/refresh", validate(refreshTokenSchema), authController.refresh);
router.post("/logout", validate(refreshTokenSchema), authController.logout);
router.post("/resend-verification-code", validate(resendVerificationCodeSchema), authController.resendVerificationCode);
router.post("/forgot-password", validate(forgotPasswordSchema), authController.forgotPassword);
router.post("/verify-reset-code", validate(verifyResetCodeSchema), authController.verifyResetCode);
router.post("/reset-password", validate(resetPasswordSchema), authController.resetPassword);
router.post("/change-password", authMiddleware, validate(changePasswordSchema), authController.changePassword);

//ADMIN AUTH ROUTES 

router.post("/admin/login", validate(loginSchema), authController.adminLogin);
router.post("/admin/forgot-password", validate(forgotPasswordSchema), authController.adminForgotPassword);
router.post("/admin/verify-reset-code", validate(verifyResetCodeSchema), authController.adminVerifyResetCode);
router.post("/admin/reset-password", validate(resetPasswordSchema), authController.adminResetPassword);




export default router;
