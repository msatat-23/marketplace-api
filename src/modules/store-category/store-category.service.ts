import { AppError } from "../../core/errors/app-error";
import * as storeCategoryRepository from "./store-category.repository";
import {
    CreateStoreCategoryInput,
    UpdateStoreCategoryInput,
} from "./store-category.types";

const ensureStoreOwnership = async (storeId: string, userId: string) => {
    const store = await storeCategoryRepository.findStoreByIdAndUserId(
        storeId,
        userId
    );

    if (!store) {
        throw new AppError("Store not found", 404);
    }

    return store;
};

const ensureParentStoreCategoryExists = async (
    storeId: string,
    parentId?: string | null
) => {
    if (!parentId) {
        return null;
    }

    const parentCategory = await storeCategoryRepository.findStoreCategoryById(
        parentId,
        storeId
    );

    if (!parentCategory) {
        throw new AppError("Parent store category not found", 404);
    }

    return parentCategory;
};

const ensureNoCircularReference = async (
    storeId: string,
    categoryId: string,
    parentId?: string | null
) => {
    if (!parentId) {
        return;
    }

    let currentParentId: string | null | undefined = parentId;

    while (currentParentId) {
        if (currentParentId === categoryId) {
            throw new AppError(
                "Circular store category hierarchy is not allowed",
                400
            );
        }

        const currentParent = await storeCategoryRepository.findStoreCategoryById(
            currentParentId,
            storeId
        );

        if (!currentParent) {
            break;
        }

        currentParentId = currentParent.parentId;
    }
};

export const listTopStoreCategories = async (
    userId: string,
    storeId: string
) => {
    await ensureStoreOwnership(storeId, userId);
    return storeCategoryRepository.findTopStoreCategories(storeId);
};

export const listStoreCategoryChildren = async (
    userId: string,
    storeId: string,
    parentId: string
) => {
    await ensureStoreOwnership(storeId, userId);

    const parent = await storeCategoryRepository.findStoreCategoryById(
        parentId,
        storeId
    );

    if (!parent) {
        throw new AppError("Store category not found", 404);
    }

    return storeCategoryRepository.findStoreCategoryChildren(storeId, parentId);
};

export const getStoreCategoryById = async (
    userId: string,
    storeId: string,
    id: string
) => {
    await ensureStoreOwnership(storeId, userId);

    const category = await storeCategoryRepository.findStoreCategoryById(
        id,
        storeId
    );

    if (!category) {
        throw new AppError("Store category not found", 404);
    }

    return category;
};

export const createStoreCategory = async (
    userId: string,
    storeId: string,
    payload: CreateStoreCategoryInput
) => {
    await ensureStoreOwnership(storeId, userId);
    await ensureParentStoreCategoryExists(storeId, payload.parentId);

    return storeCategoryRepository.createStoreCategory(storeId, {
        ...payload,
    });
};

export const updateStoreCategory = async (
    userId: string,
    storeId: string,
    id: string,
    payload: UpdateStoreCategoryInput
) => {
    await ensureStoreOwnership(storeId, userId);

    const existingCategory = await storeCategoryRepository.findStoreCategoryById(
        id,
        storeId
    );

    if (!existingCategory) {
        throw new AppError("Store category not found", 404);
    }

    if (payload.parentId === id) {
        throw new AppError("Store category cannot be its own parent", 400);
    }

    if (payload.parentId !== undefined) {
        await ensureParentStoreCategoryExists(storeId, payload.parentId);
        await ensureNoCircularReference(storeId, id, payload.parentId);
    }

    return storeCategoryRepository.updateStoreCategory(id, {
        ...payload,
    });
};

export const deleteStoreCategory = async (
    userId: string,
    storeId: string,
    id: string
) => {
    await ensureStoreOwnership(storeId, userId);

    const existingCategory = await storeCategoryRepository.findStoreCategoryById(
        id,
        storeId
    );

    if (!existingCategory) {
        throw new AppError("Store category not found", 404);
    }

    return storeCategoryRepository.deleteStoreCategory(id);
};

export const listPublicTopStoreCategories = async (storeId: string) => {
    return storeCategoryRepository.findPublicTopStoreCategories(storeId);
};

export const listPublicStoreCategoryChildren = async (
    storeId: string,
    parentId: string
) => {
    const parent = await storeCategoryRepository.findPublicStoreCategoryById(
        parentId,
        storeId
    );

    if (!parent) {
        throw new AppError("Store category not found", 404);
    }

    return storeCategoryRepository.findPublicStoreCategoryChildren(
        storeId,
        parentId
    );
};

export const getPublicStoreCategoryById = async (
    storeId: string,
    id: string
) => {
    const category = await storeCategoryRepository.findPublicStoreCategoryById(
        id,
        storeId
    );

    if (!category) {
        throw new AppError("Store category not found", 404);
    }

    return category;
};