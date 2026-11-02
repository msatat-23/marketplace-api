import { AppError } from "../../core/errors/app-error";
import { compareValue, hashValue } from "../../lib/password";
import { generateVerificationCode } from "../../core/utils/generate-verification-code";
import { whatsappService } from "../auth/whatsapp.service";
import * as userRepository from "./user.repository";
import * as phoneChangeRepository from "./phone-change.repository";
import {
    RequestPhoneChangeInput,
    UpdateProfileInput,
    VerifyPhoneChangeInput,
} from "./user.types";

import * as notificationService from "../notification/notification.service";
const sanitizeUser = (user: any) => {
    const { passwordHash, ...safeUser } = user;
    return safeUser;
};

const RESEND_COOLDOWN_IN_MS = 60 * 1000;

const ensureResendCooldownPassed = (lastSentAt: Date) => {
    const diff = Date.now() - lastSentAt.getTime();

    if (diff < RESEND_COOLDOWN_IN_MS) {
        throw new AppError("You can request a new code after 1 minute", 429);
    }
};

const sendPhoneChangeCode = async (
    userId: string,
    newPhone: string,
    options?: {
        enforceCooldown?: boolean;
    }
) => {
    const code = generateVerificationCode();
    const codeHash = await hashValue(code);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    const existingRequest =
        await phoneChangeRepository.findLatestActivePhoneChangeRequest(
            userId,
            newPhone
        );

    if (existingRequest) {

        if (options?.enforceCooldown) {
            ensureResendCooldownPassed(existingRequest.updatedAt);
        }

        await phoneChangeRepository.updatePhoneChangeRequest(
            existingRequest.id,
            codeHash,
            expiresAt
        );
    } else {
        await phoneChangeRepository.createPhoneChangeRequest({
            userId,
            newPhone,
            codeHash,
            expiresAt,
        });
    }

    const message = `رمز التحقق الخاص بك هو: ${code}. صالح لمدة 10 دقائق.`;

    await whatsappService.sendMessage({
        phone: newPhone,
        message,
    });

    return {
        message: "Verification code sent to WhatsApp",
    };
};

export const getMe = async (userId: string) => {
    const user = await userRepository.findUserById(userId);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    return sanitizeUser(user);
};

export const updateMe = async (
    userId: string,
    payload: UpdateProfileInput
) => {
    const user = await userRepository.findUserById(userId);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    const updatedUser = await userRepository.updateUserProfile(userId, payload);

    return sanitizeUser(updatedUser);
};

export const requestPhoneChange = async (
    userId: string,
    payload: RequestPhoneChangeInput
) => {
    const user = await userRepository.findUserById(userId);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    if (user.phone === payload.newPhone) {
        throw new AppError("The new phone number is the same as the current one", 400);
    }

    const existingUser = await userRepository.findUserByPhone(payload.newPhone);

    if (existingUser) {
        throw new AppError("Phone number is already in use", 409);
    }

    return sendPhoneChangeCode(userId, payload.newPhone);
};

export const resendPhoneChangeCode = async (
    userId: string,
    payload: RequestPhoneChangeInput
) => {
    const user = await userRepository.findUserById(userId);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    if (user.phone === payload.newPhone) {
        throw new AppError("The new phone number is the same as the current one", 400);
    }

    const existingUser = await userRepository.findUserByPhone(payload.newPhone);

    if (existingUser && existingUser.id !== userId) {
        throw new AppError("Phone number is already in use", 409);
    }

    return sendPhoneChangeCode(userId, payload.newPhone, {
        enforceCooldown: true,
    });
};

export const verifyPhoneChange = async (
    userId: string,
    payload: VerifyPhoneChangeInput
) => {
    const user = await userRepository.findUserById(userId);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    const request =
        await phoneChangeRepository.findLatestActivePhoneChangeRequest(
            userId,
            payload.newPhone
        );

    if (!request) {
        throw new AppError("Invalid phone or code", 400);
    }

    const isValidCode = await compareValue(payload.code, request.codeHash);

    if (!isValidCode) {
        throw new AppError("Invalid phone or code", 400);
    }

    const existingUser = await userRepository.findUserByPhone(payload.newPhone);

    if (existingUser && existingUser.id !== userId) {
        throw new AppError("Phone number is already in use", 409);
    }

    await userRepository.updateUserPhone(userId, payload.newPhone);
    await phoneChangeRepository.consumePhoneChangeRequest(request.id);

    await notificationService.createSystemNotification({
        userId,
        type: "PHONE_CHANGED",
        title: "تم تغيير رقم الهاتف",
        description: "تم تحديث رقم هاتفك بنجاح.",
    });

    const updatedUser = await userRepository.findUserById(userId);

    return sanitizeUser(updatedUser);
};

export const deleteMyAccount = async (userId: string) => {
    const user = await userRepository.findUserById(userId);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    await phoneChangeRepository.deletePhoneChangeRequestsByUserId(userId);
    await userRepository.deleteUser(userId);

    return {
        message: "Account deleted successfully",
    };
};