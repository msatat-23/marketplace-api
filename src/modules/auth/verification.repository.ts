import { prisma } from "../../lib/prisma";
import { CreatePhoneVerificationCodeInput } from "./auth.types";


export const createPhoneVerificationCode = async (
    data: CreatePhoneVerificationCodeInput
) => {
    return prisma.phoneVerificationCode.create({
        data,
    });
};

export const findLatestActiveCodeByPhone = async (phone: string) => {
    return prisma.phoneVerificationCode.findFirst({
        where: {
            phone,
            consumedAt: null,
            expiresAt: {
                gt: new Date()
            }
        },
        orderBy: {
            createdAt: "desc"
        }
    });
};

export const consumeCode = async (id: string) => {
    return prisma.phoneVerificationCode.update({
        where: { id },
        data: { consumedAt: new Date() }
    });
};

export const updatePhoneVerificationCode = async (
    id: string,
    codeHash: string,
    expiresAt: Date
) => {
    return prisma.phoneVerificationCode.update({
        where: { id },
        data: {
            codeHash,
            expiresAt,
            consumedAt: null,
        },
    });
};

export const deleteActiveCodesByPhone = async (phone: string) => {
    return prisma.phoneVerificationCode.deleteMany({
        where: {
            phone,
            consumedAt: null,
            expiresAt: {
                gt: new Date(),
            },
        },
    });
};