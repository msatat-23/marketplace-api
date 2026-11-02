import { AppError } from "../../core/errors/app-error";
import { generateVerificationCode } from "../../core/utils/generate-verification-code";
import { createAuthTokens } from "./create-auth-tokens";
import { signAccessToken, signRefreshToken, signResetToken, verifyRefreshToken, verifyResetToken } from "../../lib/jwt";
import * as sessionRepository from "./session.repositoty";
import { compareValue, hashValue } from "../../lib/password";
import * as authRepository from "./auth.repository";
import {
    LoginInput,
    RegisterInput,
    UserRole,
    VerifyPhoneInput,
    ResendVerificationCodeInput,
    ForgotPasswordInput,
    VerifyResetCodeInput,
    ResetPasswordInput,
    ChangePasswordInput
} from "./auth.types";
import * as verificationRepository from "./verification.repository";
import { whatsappService } from "./whatsapp.service";
import * as notificationService from "../notification/notification.service";
import * as passwordResetRepository from "./password-reset.repository";

const sanitizeUser = (user: any) => {
    const { passwordHash, ...safeUser } = user;
    return safeUser;
};

const RESEND_COOLDOWN_IN_MS = 60 * 1000;

const ensureResendCooldownPassed = (lastSentAt: Date) => {
    const diff = Date.now() - lastSentAt.getTime();

    if (diff < RESEND_COOLDOWN_IN_MS) {
        const remainingSeconds = Math.ceil(
            (RESEND_COOLDOWN_IN_MS - diff) / 1000
        );

        throw new AppError(`يمكنك إعادة إرسال الكود بعد ${remainingSeconds} ثانية`, 429);
    }
};

const sendPhoneVerificationCode = async (
    userId: string,
    phone: string,
    options?: {
        enforceCooldown?: boolean;
    }
) => {
    const code = generateVerificationCode();
    const codeHash = await hashValue(code);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    const oldCode =
        await verificationRepository.findLatestActiveCodeByPhone(phone);

    if (oldCode) {
        if (options?.enforceCooldown) {
            ensureResendCooldownPassed(oldCode.updatedAt);
        }

        await verificationRepository.updatePhoneVerificationCode(
            oldCode.id,
            codeHash,
            expiresAt
        );
    } else {
        await verificationRepository.createPhoneVerificationCode({
            userId,
            phone,
            codeHash,
            expiresAt,
        });
    }

    const message = `رمز التحقق الخاص بك هو: ${code}. صالح لمدة 10 دقائق.`;

    console.log("SENDING RESET CODE", {
        phone,
        code,
        time: new Date().toISOString(),
    });

    await whatsappService.sendMessage({
        phone,
        message,
    });

    return {
        message: "Verification code sent to WhatsApp",
    };
};

const sendPasswordResetCode = async (
    userId: string,
    phone: string,
    options?: {
        enforceCooldown?: boolean;
    }
) => {
    const code = generateVerificationCode();
    const codeHash = await hashValue(code);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    const oldCode =
        await passwordResetRepository.findLatestActiveResetCodeByPhone(phone);

    if (oldCode) {
        if (options?.enforceCooldown) {
            ensureResendCooldownPassed(oldCode.updatedAt);
        }

        await passwordResetRepository.updatePasswordResetCode(
            oldCode.id,
            codeHash,
            expiresAt
        );
    } else {
        await passwordResetRepository.createPasswordResetCode({
            userId,
            phone,
            codeHash,
            expiresAt,
        });
    }

    const message = `رمز إعادة تعيين كلمة المرور هو: ${code}. صالح لمدة 10 دقائق.`;

    await whatsappService.sendMessage({
        phone,
        message,
    });

    return {
        message: "Password reset code sent to WhatsApp",
    };
};

export const resendVerificationCode = async (
    input: ResendVerificationCodeInput
) => {
    const user = await authRepository.findUserByPhone(input.phone);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    if (user.phoneVerified) {
        throw new AppError("Phone number is already verified", 400);
    }

    return sendPhoneVerificationCode(user.id, user.phone, {
        enforceCooldown: true,
    });
};

export const register = async (input: RegisterInput) => {
    const existingUser = await authRepository.findUserByPhone(input.phone);

    if (existingUser) {
        throw new AppError("Phone number is already in use", 409);
    }

    const passwordHash = await hashValue(input.password);

    const user = await authRepository.createUser({
        fullName: input.fullName,
        phone: input.phone,
        passwordHash,
    });

    await notificationService.createSystemNotification({
        userId: user.id,
        type: "ACCOUNT_CREATED",
        title: "تم إنشاء الحساب",
        description: "تم إنشاء حسابك بنجاح.",
    });

    return sendPhoneVerificationCode(user.id, user.phone);
};

export const login = async (input: LoginInput) => {
    const user = await authRepository.findUserByPhone(input.phone);

    const invalidCredentialsMessage = "رقم الهاتف أو كلمة المرور غير صحيحة، يرجى المحاولة مرة أخرى.";

    if (!user) {
        throw new AppError(invalidCredentialsMessage, 401);
    }

    const isPasswordValid = await compareValue(
        input.password,
        user.passwordHash
    );

    if (!isPasswordValid) {
        throw new AppError(invalidCredentialsMessage, 401);
    }

    if (input.requireAdmin && (user.role === "USER")) {
        throw new AppError("Forbidden", 403);
    }

    if (user.status === "SUSPENDED") {
        throw new AppError("Your account is suspended", 403);
    }

    if (!user.phoneVerified) {
        return sendPhoneVerificationCode(user.id, user.phone, {
            enforceCooldown: true,
        });
    }

    await authRepository.updateLastLoginAt(user.id);

    const { accessToken, refreshToken } = await createAuthTokens(user.id, user.role);

    return {
        user: sanitizeUser(user),
        accessToken,
        refreshToken,
    };
};

export const getMe = async (userId: string) => {
    const user = await authRepository.findUserById(userId);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    return sanitizeUser(user);
};

export const verifyPhone = async (input: VerifyPhoneInput) => {
    const user = await authRepository.findUserByPhone(input.phone);

    if (!user) {
        throw new AppError("Invalid phone or code", 400);
    }

    if (user.phoneVerified) {
        throw new AppError("Phone number is already verified", 400);
    }

    const verificationCode =
        await verificationRepository.findLatestActiveCodeByPhone(input.phone);

    if (!verificationCode) {
        throw new AppError("Invalid phone or code", 400);
    }

    const isValidCode = await compareValue(input.code, verificationCode.codeHash);

    if (!isValidCode) {
        throw new AppError("Invalid phone or code", 400);
    }

    await notificationService.createSystemNotification({
        userId: user.id,
        type: "PHONE_VERIFIED",
        title: "تم توثيق رقم الهاتف",
        description: "تم توثيق رقم هاتفك بنجاح.",
    });

    await authRepository.markPhoneAsVerified(user.id);
    await verificationRepository.consumeCode(verificationCode.id);

    const freshUser = await authRepository.findUserById(user.id);

    const { accessToken, refreshToken } = await createAuthTokens(user.id, user.role);

    return {
        user: sanitizeUser(freshUser),
        accessToken,
        refreshToken,
    };
};

export const refreshSession = async (refreshToken: string) => {
    let payload: { userId: string; sessionId: string; role: UserRole };

    try {
        payload = verifyRefreshToken(refreshToken);
    } catch {
        throw new AppError("Invalid refresh token", 401);
    }

    const session = await sessionRepository.findSessionById(payload.sessionId);

    if (!session || session.revokedAt) {
        throw new AppError("Invalid session", 401);
    }

    if (session.expiresAt < new Date()) {
        throw new AppError("Refresh token expired", 401);
    }

    const isValid = await compareValue(refreshToken, session.refreshTokenHash);

    if (!isValid) {
        throw new AppError("Invalid refresh token", 401);
    }

    const newAccessToken = signAccessToken({
        userId: payload.userId,
        role: payload.role,
    });

    const newRefreshToken = signRefreshToken({
        userId: payload.userId,
        sessionId: session.id,
        role: payload.role,
    });

    const newExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const newRefreshTokenHash = await hashValue(newRefreshToken);

    await sessionRepository.updateSessionRefreshTokenHash(
        session.id,
        newRefreshTokenHash,
        newExpiresAt
    );

    return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
    };
};

export const logout = async (refreshToken: string) => {
    let payload: { userId: string; sessionId: string };

    try {
        payload = verifyRefreshToken(refreshToken);
    } catch {
        return;
    }

    const session = await sessionRepository.findSessionById(payload.sessionId);

    if (!session || session.revokedAt) {
        return;
    }

    await sessionRepository.revokeSession(session.id);
};

export const forgotPassword = async (input: ForgotPasswordInput) => {
    const user = await authRepository.findUserByPhone(input.phone);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    if (input.requireAdmin && user.role === "USER") {
        throw new AppError("Forbidden", 403);
    }

    if (user.status === "SUSPENDED") {
        throw new AppError("Your account is suspended", 403);
    }

    return sendPasswordResetCode(user.id, user.phone, {
        enforceCooldown: true,
    });
};

export const verifyResetCode = async (input: VerifyResetCodeInput) => {
    const user = await authRepository.findUserByPhone(input.phone);

    if (!user) {
        throw new AppError("Invalid phone or code", 400);
    }

    const resetCode = await passwordResetRepository.findLatestActiveResetCodeByPhone(input.phone);

    if (!resetCode) {
        throw new AppError("Invalid phone or code", 400);
    }

    const isValidCode = await compareValue(input.code, resetCode.codeHash);

    if (!isValidCode) {
        throw new AppError("Invalid phone or code", 400);
    }

    if (input.requireAdmin && user.role === "USER") {
        throw new AppError("Forbidden", 403);
    }

    const resetToken = signResetToken({
        userId: user.id,
        phone: user.phone,
    });

    return {
        message: "Reset code verified successfully",
        resetToken,
    };
};

export const resetPassword = async (input: ResetPasswordInput) => {
    let payload: { userId: string; phone: string };

    try {
        payload = verifyResetToken(input.resetToken);
    } catch {
        throw new AppError("Invalid or expired reset token", 401);
    }

    if (payload.phone !== input.phone) {
        throw new AppError("Invalid reset token", 401);
    }

    const user = await authRepository.findUserByPhone(input.phone);
    if (!user) {
        throw new AppError("User not found", 404);
    }

    if (input.requireAdmin && user.role === "USER") {
        throw new AppError("Forbidden", 403);
    }

    const passwordHash = await hashValue(input.newPassword);
    await authRepository.updatePasswordHash(user.id, passwordHash);

    const resetCode = await passwordResetRepository.findLatestActiveResetCodeByPhone(input.phone);
    if (resetCode && !resetCode.consumedAt) {
        await passwordResetRepository.consumePasswordResetCode(resetCode.id);
    }

    return {
        message: "Password reset successfully",
    };
};

export const changePassword = async (
    userId: string,
    input: ChangePasswordInput
) => {
    const user = await authRepository.findUserById(userId);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    const isCurrentPasswordValid = await compareValue(
        input.currentPassword,
        user.passwordHash
    );

    if (!isCurrentPasswordValid) {
        throw new AppError("Current password is incorrect", 400);
    }

    const passwordHash = await hashValue(input.newPassword);
    await authRepository.updatePasswordHash(user.id, passwordHash);

    return {
        message: "Password changed successfully",
    };
};