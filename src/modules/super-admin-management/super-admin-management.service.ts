import { AppError } from "../../core/errors/app-error";
import { generateVerificationCode } from "../../core/utils/generate-verification-code";
import { hashValue } from "../../lib/password";
import * as verificationRepository from "../auth/verification.repository";
import { whatsappService } from "../auth/whatsapp.service";
import * as notificationService from "../notification/notification.service";
import * as repository from "./super-admin-management.repository";
import type { CreateAdminInput } from "./super-admin-management.types";

const sendPhoneVerificationCode = async (
    userId: string,
    phone: string
) => {
    const code = generateVerificationCode();
    const codeHash = await hashValue(code);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    const oldCode =
        await verificationRepository.findLatestActiveCodeByPhone(phone);

    if (oldCode) {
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

    await whatsappService.sendMessage({
        phone,
        message,
    });

    return {
        message: "Verification code sent to WhatsApp",
    };
};

const sanitizeUser = (user: any) => {
    const { passwordHash, ...safeUser } = user;
    return safeUser;
};

export const createAdmin = async (input: CreateAdminInput) => {
    const existingUser = await repository.findUserByPhone(input.phone);

    if (existingUser) {
        throw new AppError("Phone number is already in use", 409);
    }

    const passwordHash = await hashValue(input.password);

    const user = await repository.createAdmin({
        ...input,
        passwordHash,
    });

    await notificationService.createSystemNotification({
        userId: user.id,
        type: "ACCOUNT_CREATED",
        title: "تم إنشاء الحساب الإداري",
        description: "تم إنشاء حساب إداري جديد لك بنجاح.",
    });

    await sendPhoneVerificationCode(user.id, user.phone);

    return {
        user: sanitizeUser(user),
        message: "Admin created successfully",
    };
};