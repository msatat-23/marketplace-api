import { prisma } from "../../lib/prisma";
import { UpdateStoreInput } from "./store.types";

export const findStoresByUserId = async (userId: string) => {
    return prisma.store.findMany({
        where: { userId },
        orderBy: {
            createdAt: "desc",
        },
        include: {
            city: true,
        },
    });
};

export const findUserStoreById = async (storeId: string, userId: string) => {
    return prisma.store.findFirst({
        where: {
            id: storeId,
            userId,
        },
        include: {
            city: true,
        },
    });
};

export const updateStore = async (
    storeId: string,
    payload: UpdateStoreInput
) => {
    return prisma.store.update({
        where: { id: storeId },
        data: payload,
        include: {
            city: true,
        },
    });
};

export const deleteStore = async (storeId: string) => {
    return prisma.store.delete({
        where: { id: storeId }
    });
};