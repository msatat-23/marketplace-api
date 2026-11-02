import { AppError } from "../../core/errors/app-error";
import {
    CategoryAttributeDataType,
} from "../../generated/prisma/client";
import * as adminCategoryAttributeRepository from "./admin-category-attribute.repository";
import type {
    AdminCategoryAttributeListFilters,
    CreateAdminCategoryAttributeInput,
    ToggleAdminCategoryAttributeActiveInput,
    UpdateAdminCategoryAttributeInput,
} from "./admin-category-attribute.types";

const ensureValidOptionsRules = (
    dataType: CategoryAttributeDataType
) => {
    return (
        dataType === CategoryAttributeDataType.SELECT ||
        dataType === CategoryAttributeDataType.MULTI_SELECT
    );
};

const ensureValidReferenceRules = (
    dataType: CategoryAttributeDataType
) => {
    return dataType === CategoryAttributeDataType.REFERENCE;
};

export const listCategoryAttributes = async (
    filters: AdminCategoryAttributeListFilters
) => {
    const category = await adminCategoryAttributeRepository.findCategoryById(
        filters.categoryId
    );

    if (!category) {
        throw new AppError("Category not found", 404);
    }

    const result = await adminCategoryAttributeRepository.listCategoryAttributes(
        filters
    );

    return {
        category,
        items: result.items.map((item) => ({
            ...item,
            dependsOnAttrName: item.dependsOnAttr?.name ?? null,
            optionsCount: item.categoryAttributeOptions.length,
        })),
        pagination: result.pagination,
    };
};

export const getCategoryAttributesSummary = async (categoryId: string) => {
    const category = await adminCategoryAttributeRepository.findCategoryById(
        categoryId
    );

    if (!category) {
        throw new AppError("Category not found", 404);
    }

    const summary =
        await adminCategoryAttributeRepository.getCategoryAttributesSummary(
            categoryId
        );

    return {
        category,
        summary,
    };
};

export const getCategoryAttributeById = async (id: string) => {
    const attribute = await adminCategoryAttributeRepository.findCategoryAttributeById(id);

    if (!attribute) {
        throw new AppError("Category attribute not found", 404);
    }

    return attribute;
};

export const createCategoryAttribute = async (
    payload: CreateAdminCategoryAttributeInput
) => {
    const category = await adminCategoryAttributeRepository.findCategoryById(
        payload.categoryId
    );

    if (!category) {
        throw new AppError("Category not found", 404);
    }

    const existingAttribute =
        await adminCategoryAttributeRepository.findCategoryAttributeByName(
            payload.categoryId,
            payload.name
        );

    if (existingAttribute) {
        throw new AppError("Attribute name already exists in this category", 409);
    }

    if (!ensureValidReferenceRules(payload.dataType) && payload.referenceSource) {
        throw new AppError("referenceSource is only valid for REFERENCE data type", 400);
    }

    if (
        ensureValidReferenceRules(payload.dataType) &&
        !payload.referenceSource
    ) {
        throw new AppError("referenceSource is required for REFERENCE data type", 400);
    }

    if (
        !ensureValidOptionsRules(payload.dataType) &&
        payload.dependsOnAttrId
    ) {
        // dependsOnAttr can still be valid conceptually outside selects,
        // but for v1 we allow it only where business logic is clearer.
    }

    return adminCategoryAttributeRepository.createCategoryAttribute(payload);
};

export const updateCategoryAttribute = async (
    id: string,
    payload: UpdateAdminCategoryAttributeInput
) => {
    const attribute = await adminCategoryAttributeRepository.findCategoryAttributeById(id);

    if (!attribute) {
        throw new AppError("Category attribute not found", 404);
    }

    const nextName = payload.name ?? attribute.name;
    const nextDataType = payload.dataType ?? attribute.dataType;
    const nextReferenceSource =
        payload.referenceSource !== undefined
            ? payload.referenceSource
            : attribute.referenceSource;

    const existingAttribute =
        await adminCategoryAttributeRepository.findCategoryAttributeByName(
            attribute.categoryId ?? "",
            nextName,
            id
        );

    if (existingAttribute) {
        throw new AppError("Attribute name already exists in this category", 409);
    }

    if (
        !ensureValidReferenceRules(nextDataType) &&
        nextReferenceSource
    ) {
        throw new AppError("referenceSource is only valid for REFERENCE data type", 400);
    }

    if (
        ensureValidReferenceRules(nextDataType) &&
        !nextReferenceSource
    ) {
        throw new AppError("referenceSource is required for REFERENCE data type", 400);
    }

    if (payload.dependsOnAttrId === id) {
        throw new AppError("Attribute cannot depend on itself", 400);
    }

    return adminCategoryAttributeRepository.updateCategoryAttribute(id, payload);
};

export const toggleCategoryAttributeActive = async (
    id: string,
    payload: ToggleAdminCategoryAttributeActiveInput
) => {
    const attribute = await adminCategoryAttributeRepository.findCategoryAttributeById(id);

    if (!attribute) {
        throw new AppError("Category attribute not found", 404);
    }

    return adminCategoryAttributeRepository.toggleCategoryAttributeActive(
        id,
        payload
    );
};