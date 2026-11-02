import { prisma } from "../../lib/prisma";

export const findUserById = async (userId: string) => {
    return prisma.user.findUnique({
        where: { id: userId },
    });
};

export const findStoreById = async (storeId: string) => {
    return prisma.store.findUnique({
        where: { id: storeId },
        include: {
            city: true,
            user: {
                select: {
                    id: true,
                    fullName: true,
                    phone: true,
                },
            },
        },
    });
};

export const findFollow = async (userId: string, storeId: string) => {
    return prisma.follow.findFirst({
        where: {
            userId,
            storeId,
        },
    });
};

export const createFollow = async (userId: string, storeId: string) => {
    return prisma.follow.create({
        data: {
            userId,
            storeId,
        },
        include: {
            store: {
                include: {
                    city: true,
                    user: {
                        select: {
                            id: true,
                            fullName: true,
                            phone: true,
                        },
                    },
                },
            },
        },
    });
};

export const deleteFollow = async (id: string) => {
    return prisma.follow.delete({
        where: { id },
    });
};

export const listUserFollows = async (userId: string) => {
    return prisma.follow.findMany({
        where: { userId },
        orderBy: {
            id: "desc",
        },
        include: {
            store: {
                include: {
                    city: true,
                    user: {
                        select: {
                            id: true,
                            fullName: true,
                            phone: true,
                        },
                    },
                },
            },
        },
    });
};

export const countStoreFollowers = async (storeId: string) => {
    return prisma.follow.count({
        where: { storeId },
    });
};

export const listStoreFollowers = async (storeId: string) => {
    return prisma.follow.findMany({
        where: { storeId },
        include: {
            user: {
                select: {
                    id: true,
                    fullName: true,
                    phone: true,
                    avatarUrl: true,
                },
            },
        },
        orderBy: {
            id: "desc",
        },
    });
};