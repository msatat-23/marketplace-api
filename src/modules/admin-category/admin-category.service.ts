import { AppError } from "../../core/errors/app-error";
import * as adminCategoryRepository from "./admin-category.repository";
import type {
    AdminCategoryListFilters,
    CreateAdminCategoryInput,
    SearchCategoriesOptionsInput,
    ToggleAdminCategoryActiveInput,
    UpdateAdminCategoryInput,
} from "./admin-category.types";

export const listCategories = async (
    filters: AdminCategoryListFilters = {}
) => {
    const result = await adminCategoryRepository.listCategories(filters);

    return {
        items: result.items.map((item) => ({
            ...item,
            parentName: item.parent?.name ?? null,
            childrenCount: item.categories.length,
            attributesCount: item.categoryAttributes.length,
        })),
        pagination: result.pagination,
    };
};

export const getCategoriesSummary = async () => {
    return adminCategoryRepository.getCategoriesSummary();
};

export const getCategoryById = async (id: string) => {
    const category = await adminCategoryRepository.findCategoryById(id);

    if (!category) {
        throw new AppError("Category not found", 404);
    }

    return category;
};

export const createCategory = async (payload: CreateAdminCategoryInput) => {
    const existingCategory = await adminCategoryRepository.findSiblingCategoryByName(
        payload.name,
        payload.parentId ?? null
    );

    if (existingCategory) {
        throw new AppError("Category name already exists under the same parent", 409);
    }

    if (payload.parentId) {
        const parent = await adminCategoryRepository.findCategoryById(payload.parentId);

        if (!parent) {
            throw new AppError("Parent category not found", 404);
        }

        if (!parent.isActive && payload.isActive !== false) {
            throw new AppError("Cannot create an active category under an inactive parent", 400);
        }
    }

    return adminCategoryRepository.createCategory(payload);
};

export const updateCategory = async (
    id: string,
    payload: UpdateAdminCategoryInput
) => {
    const category = await adminCategoryRepository.findCategoryById(id);

    if (!category) {
        throw new AppError("Category not found", 404);
    }

    const nextParentId =
        payload.parentId !== undefined ? payload.parentId : category.parentId;

    const nextName = payload.name ?? category.name;

    const existingCategory = await adminCategoryRepository.findSiblingCategoryByName(
        nextName,
        nextParentId ?? null,
        id
    );

    if (existingCategory) {
        throw new AppError("Category name already exists under the same parent", 409);
    }

    if (nextParentId === id) {
        throw new AppError("Category cannot be its own parent", 400);
    }

    if (nextParentId) {
        const parent = await adminCategoryRepository.findCategoryById(nextParentId);

        if (!parent) {
            throw new AppError("Parent category not found", 404);
        }

        const nextIsActive =
            payload.isActive !== undefined ? payload.isActive : category.isActive;

        if (!parent.isActive && nextIsActive) {
            throw new AppError("Cannot keep category active under an inactive parent", 400);
        }
    }

    return adminCategoryRepository.updateCategory(id, payload);
};

export const toggleCategoryActive = async (
    id: string,
    payload: ToggleAdminCategoryActiveInput
) => {
    const category = await adminCategoryRepository.findCategoryById(id);

    if (!category) {
        throw new AppError("Category not found", 404);
    }

    if (payload.isActive && category.parentId) {
        const parent = await adminCategoryRepository.findCategoryById(category.parentId);

        if (!parent) {
            throw new AppError("Parent category not found", 404);
        }

        if (!parent.isActive) {
            throw new AppError("Cannot activate category while parent is inactive", 400);
        }
    }

    return adminCategoryRepository.toggleCategoryActive(id, payload);
};

export const searchCategoriesOptions = async (
    input: SearchCategoriesOptionsInput
) => {
    const items = await adminCategoryRepository.searchCategoriesOptions(input);

    return items.map((item) => ({
        value: item.id,
        label: item.name,
        meta: {
            parentId: item.parentId,
            isActive: item.isActive,
        },
    }));
};