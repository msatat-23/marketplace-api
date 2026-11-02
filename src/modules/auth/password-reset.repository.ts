import { prisma } from "../../lib/prisma";
import { CreatePhoneVerificationCodeInput } from "./auth.types";

export const createPasswordResetCode = async (
    data: CreatePhoneVerificationCodeInput
) => {
    return prisma.passwordResetCode.create({
        data,
    });
};

export const findLatestActiveResetCodeByPhone = async (phone: string) => {
    return prisma.passwordResetCode.findFirst({
        where: {
            phone,
            consumedAt: null,
            expiresAt: {
                gt: new Date(),
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });
};

export const updatePasswordResetCode = async (
    id: string,
    codeHash: string,
    expiresAt: Date
) => {
    return prisma.passwordResetCode.update({
        where: { id },
        data: {
            codeHash,
            expiresAt,
            consumedAt: null,
        },
    });
};

export const consumePasswordResetCode = async (id: string) => {
    return prisma.passwordResetCode.update({
        where: { id },
        data: {
            consumedAt: new Date(),
        },
    });
};