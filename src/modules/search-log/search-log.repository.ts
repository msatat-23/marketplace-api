import { prisma } from "../../lib/prisma";

export const findUserById = async (userId: string) => {
    return prisma.user.findUnique({
        where: { id: userId },
    });
};

export const findSearchLogByUserAndText = async (userId: string, text: string) => {
    return prisma.searchLog.findFirst({
        where: {
            userId,
            text: {
                equals: text.trim(),
                mode: "insensitive",
            },
        },
    });
};

export const createSearchLog = async (userId: string, text: string) => {
    return prisma.searchLog.create({
        data: {
            userId,
            text: text.trim(),
        },
    });
};

export const touchSearchLog = async (id: string, text: string) => {
    return prisma.searchLog.update({
        where: { id },
        data: {
            text: text.trim(),
        },
    });
};

export const listUserSearchLogs = async (userId: string) => {
    return prisma.searchLog.findMany({
        where: { userId },
        orderBy: [
            { updatedAt: "desc" },
            { createdAt: "desc" },
        ],
    });
};

export const findSearchLogById = async (id: string) => {
    return prisma.searchLog.findUnique({
        where: { id },
    });
};

export const deleteSearchLog = async (id: string) => {
    return prisma.searchLog.delete({
        where: { id },
    });
};

export const deleteAllUserSearchLogs = async (userId: string) => {
    return prisma.searchLog.deleteMany({
        where: { userId },
    });
};