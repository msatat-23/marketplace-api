import { prisma } from "../../lib/prisma";

export const createPhoneChangeRequest = async (data: {
    userId: string;
    newPhone: string;
    codeHash: string;
    expiresAt: Date;
}) => {
    return prisma.phoneChangeRequest.create({
        data,
    });
};

export const findLatestActivePhoneChangeRequest = async (
    userId: string,
    newPhone: string
) => {
    return prisma.phoneChangeRequest.findFirst({
        where: {
            userId,
            newPhone,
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

export const consumePhoneChangeRequest = async (id: string) => {
    return prisma.phoneChangeRequest.update({
        where: { id },
        data: {
            consumedAt: new Date(),
        },
    });
};

export const deletePhoneChangeRequestsByUserId = async (userId: string) => {
    return prisma.phoneChangeRequest.deleteMany({
        where: { userId },
    });
};

export const updatePhoneChangeRequest = async (
    id: string,
    codeHash: string,
    expiresAt: Date
) => {
    return prisma.phoneChangeRequest.update({
        where: { id },
        data: {
            codeHash,
            expiresAt,
            consumedAt: null,
        },
    });
};