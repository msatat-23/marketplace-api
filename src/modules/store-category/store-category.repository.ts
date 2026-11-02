import { prisma } from "../../lib/prisma";
import {
    CreateStoreCategoryInput,
    UpdateStoreCategoryInput,
} from "./store-category.types";

export const findStoreByIdAndUserId = async (
    storeId: string,
    userId: string
) => {
    return prisma.store.findFirst({
        where: {
            id: storeId,
            userId,
        },
    });
};

export const findTopStoreCategories = async (storeId: string) => {
    return prisma.storeCategory.findMany({
        where: {
            storeId,
            parentId: null,
        },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        include: {
            parent: true,
            categories: true,
            store: true
        },
    });
};


export const findPublicTopStoreCategories = async (storeId: string) => {
    return prisma.storeCategory.findMany({
        where: {
            storeId,
            parentId: null,
            isActive: true,
        },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        include: {
            categories: {
                where: {
                    isActive: true,
                },
                orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
            },
        },
    });
};

export const findStoreCategoryChildren = async (
    storeId: string,
    parentId: string
) => {
    return prisma.storeCategory.findMany({
        where: {
            storeId,
            parentId,
        },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        include: {
            parent: true,
            categories: true,
            store: true
        },
    });
};

export const findPublicStoreCategoryChildren = async (
    storeId: string,
    parentId: string
) => {
    return prisma.storeCategory.findMany({
        where: {
            storeId,
            parentId,
            isActive: true,
        },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        include: {
            categories: {
                where: {
                    isActive: true,
                },
                orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
            },
        },
    });
};

export const findStoreCategoryById = async (id: string, storeId: string) => {
    return prisma.storeCategory.findFirst({
        where: {
            id,
            storeId,
        },
        include: {
            parent: true,
            categories: true,
            store: true,
        },
    });
};

export const findPublicStoreCategoryById = async (
    id: string,
    storeId: string
) => {
    return prisma.storeCategory.findFirst({
        where: {
            id,
            storeId,
            isActive: true,
        },
        include: {
            parent: true,
            categories: {
                where: {
                    isActive: true,
                },
                orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
            },
        },
    });
};

export const createStoreCategory = async (
    storeId: string,
    payload: CreateStoreCategoryInput
) => {
    return prisma.storeCategory.create({
        data: {
            storeId,
            parentId: payload.parentId ?? null,
            name: payload.name,
            description: payload.description,
            iconUrl: payload.iconUrl,
            sortOrder: payload.sortOrder ?? 0,
            isActive: payload.isActive ?? true,
        },
        include: {
            parent: true,
            categories: true,
            store: true,
        },
    });
};


export const updateStoreCategory = async (
    id: string,
    payload: UpdateStoreCategoryInput
) => {
    return prisma.storeCategory.update({
        where: { id },
        data: {
            parentId:
                payload.parentId === undefined ? undefined : payload.parentId,
            name: payload.name,
            description: payload.description,
            iconUrl: payload.iconUrl,
            sortOrder: payload.sortOrder,
            isActive: payload.isActive,
        },
        include: {
            parent: true,
            categories: true,
            store: true,
        },
    });
};

export const deleteStoreCategory = async (id: string) => {
    return prisma.storeCategory.delete({
        where: { id },
    });
};