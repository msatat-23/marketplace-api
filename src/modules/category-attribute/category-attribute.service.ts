import { AppError } from "../../core/errors/app-error";
import * as repository from "./category-attribute.repository";
import {
    CreateCategoryAttributeInput,
    UpdateCategoryAttributeInput,
} from "./category-attribute.types";

const ensureOwnerExists = async (input: {
    categoryId?: string | null;
    storeCategoryId?: string | null;
}) => {
    if (!!input.categoryId === !!input.storeCategoryId) {
        throw new AppError("Exactly one of categoryId or storeCategoryId must be provided", 400);
    }

    if (input.categoryId) {
        const category = await repository.findCategoryById(input.categoryId);
        if (!category) {
            throw new AppError("Category not found", 404);
        }
        return;
    }

    if (input.storeCategoryId) {
        const storeCategory = await repository.findStoreCategoryById(input.storeCategoryId);
        if (!storeCategory) {
            throw new AppError("Store category not found", 404);
        }
        return;
    }

    throw new AppError("Owner is required", 400);
};

const ensureDependencyValid = async (input: {
    dependsOnAttrId?: string | null;
    categoryId?: string | null;
    storeCategoryId?: string | null;
    selfId?: string;
}) => {
    if (!input.dependsOnAttrId) {
        return null;
    }

    if (input.dependsOnAttrId === input.selfId) {
        throw new AppError("Attribute cannot depend on itself", 400);
    }

    const dependency = await repository.findAttributeById(input.dependsOnAttrId);

    if (!dependency) {
        throw new AppError("dependsOnAttr not found", 404);
    }

    const sameCategory =
        input.categoryId && dependency.categoryId === input.categoryId;
    const sameStoreCategory =
        input.storeCategoryId && dependency.storeCategoryId === input.storeCategoryId;

    if (!sameCategory && !sameStoreCategory) {
        throw new AppError("dependsOnAttr must belong to the same category or store category", 400);
    }

    return dependency;
};

const validateDataTypeRules = (input: {
    dataType: string;
    referenceSource?: string | null;
}) => {
    const isReference = input.dataType === "REFERENCE";

    if (isReference && !input.referenceSource) {
        throw new AppError("referenceSource is required for REFERENCE attributes", 400);
    }

    if (!isReference && input.referenceSource) {
        throw new AppError("referenceSource is only allowed for REFERENCE attributes", 400);
    }
};

export const createAttribute = async (payload: CreateCategoryAttributeInput) => {
    await ensureOwnerExists({
        categoryId: payload.categoryId,
        storeCategoryId: payload.storeCategoryId,
    });

    await ensureDependencyValid({
        dependsOnAttrId: payload.dependsOnAttrId,
        categoryId: payload.categoryId,
        storeCategoryId: payload.storeCategoryId,
    });

    validateDataTypeRules({
        dataType: payload.dataType,
        referenceSource: payload.referenceSource,
    });

    const existing = await repository.findAttributeByNameWithinOwner({
        categoryId: payload.categoryId ?? null,
        storeCategoryId: payload.storeCategoryId ?? null,
        name: payload.name,
    });

    if (existing) {
        throw new AppError("Attribute name already exists in this scope", 409);
    }

    return repository.createAttribute(payload);
};

export const updateAttribute = async (
    id: string,
    payload: UpdateCategoryAttributeInput
) => {
    const existing = await repository.findAttributeById(id);

    if (!existing) {
        throw new AppError("Attribute not found", 404);
    }

    const nextDataType = payload.dataType ?? existing.dataType;
    const nextReferenceSource =
        payload.referenceSource === undefined
            ? existing.referenceSource
            : payload.referenceSource;

    await ensureDependencyValid({
        dependsOnAttrId:
            payload.dependsOnAttrId === undefined
                ? existing.dependsOnAttrId
                : payload.dependsOnAttrId,
        categoryId: existing.categoryId,
        storeCategoryId: existing.storeCategoryId,
        selfId: id,
    });

    validateDataTypeRules({
        dataType: nextDataType,
        referenceSource: nextReferenceSource,
    });

    const duplicate = await repository.findAttributeByNameWithinOwner({
        categoryId: existing.categoryId,
        storeCategoryId: existing.storeCategoryId,
        name: payload.name ?? existing.name,
        excludeId: id,
    });

    if (duplicate) {
        throw new AppError("Attribute name already exists in this scope", 409);
    }

    return repository.updateAttribute(id, payload);
};

export const getAttributeById = async (id: string) => {
    const attribute = await repository.findAttributeById(id);

    if (!attribute) {
        throw new AppError("Attribute not found", 404);
    }

    return attribute;
};

export const listCategoryAttributes = async (categoryId: string) => {
    await ensureOwnerExists({ categoryId });
    return repository.listAttributesByCategoryId(categoryId);
};

export const listStoreCategoryAttributes = async (storeCategoryId: string) => {
    await ensureOwnerExists({ storeCategoryId });
    return repository.listAttributesByStoreCategoryId(storeCategoryId);
};

export const deleteAttribute = async (id: string) => {
    const existing = await repository.findAttributeById(id);

    if (!existing) {
        throw new AppError("Attribute not found", 404);
    }

    if (existing.dependentAttrs.length > 0) {
        throw new AppError("Cannot delete attribute because other attributes depend on it", 400);
    }

    return repository.deleteAttribute(id);
};