import { AppError } from "../../core/errors/app-error";
import * as categoryRepository from "./category.repository";
import {
    CreateCategoryInput,
    UpdateCategoryInput,
} from "./category.types";

const ensureParentCategoryExists = async (parentId?: string | null) => {
    if (!parentId) {
        return null;
    }

    const parentCategory = await categoryRepository.findCategoryById(parentId);

    if (!parentCategory) {
        throw new AppError("Parent category not found", 404);
    }

    return parentCategory;
};

const ensureNoCircularReference = async (
    categoryId: string,
    parentId?: string | null
) => {
    if (!parentId) {
        return;
    }

    let currentParentId: string | null | undefined = parentId;

    while (currentParentId) {
        if (currentParentId === categoryId) {
            throw new AppError("Circular category hierarchy is not allowed", 400);
        }

        const currentParent = await categoryRepository.findCategoryById(currentParentId);

        if (!currentParent) {
            break;
        }

        currentParentId = currentParent.parentId;
    }
};

export const listTopCategories = async () => {
    return categoryRepository.findHomeRootCategories();
};

export const listRootCategories = async () => {
    return categoryRepository.findRootCategories();
};

export const listCategoryChildren = async (parentId: string) => {
    const parent = await categoryRepository.findCategoryById(parentId);

    if (!parent || !parent.isActive) {
        throw new AppError("Category not found", 404);
    }

    return categoryRepository.findCategoryChildren(parentId);
};

export const getCategoryById = async (id: string) => {
    const category = await categoryRepository.findCategoryById(id);

    if (!category || !category.isActive) {
        throw new AppError("Category not found", 404);
    }

    return category;
};

export const getCategoryTreeNodeById = async (id: string) => {
    const category = await categoryRepository.findCategoryTreeNodeById(id);

    if (!category || !category.isActive) {
        throw new AppError("Category not found", 404);
    }

    return category;
};

export const createCategory = async (payload: CreateCategoryInput) => {
    await ensureParentCategoryExists(payload.parentId);

    return categoryRepository.createCategory({
        ...payload,
    });
};

export const updateCategory = async (
    id: string,
    payload: UpdateCategoryInput
) => {
    const existingCategory = await categoryRepository.findCategoryById(id);

    if (!existingCategory) {
        throw new AppError("Category not found", 404);
    }

    if (payload.parentId === id) {
        throw new AppError("Category cannot be its own parent", 400);
    }

    if (payload.parentId !== undefined) {
        await ensureParentCategoryExists(payload.parentId);
        await ensureNoCircularReference(id, payload.parentId);
    }

    return categoryRepository.updateCategory(id, {
        ...payload,
    });
};

export const deleteCategory = async (id: string) => {
    const existingCategory = await categoryRepository.findCategoryById(id);

    if (!existingCategory) {
        throw new AppError("Category not found", 404);
    }

    return categoryRepository.deleteCategory(id);
};