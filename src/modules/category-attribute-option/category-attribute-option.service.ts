import { AppError } from "../../core/errors/app-error";
import * as repository from "./category-attribute-option.repository";
import {
    CategoryAttributeOptionListFilters,
    CreateCategoryAttributeOptionInput,
    UpdateCategoryAttributeOptionInput,
} from "./category-attribute-option.types";

const ensureAttributeSupportsOptions = async (attributeId: string) => {
    const attribute = await repository.findAttributeById(attributeId);

    if (!attribute) {
        throw new AppError("Attribute not found", 404);
    }

    if (attribute.dataType !== "SELECT" && attribute.dataType !== "MULTI_SELECT") {
        throw new AppError(
            "Options are only allowed for SELECT or MULTI_SELECT attributes",
            400
        );
    }

    return attribute;
};

export const listOptions = async (filters: CategoryAttributeOptionListFilters) => {
    const attribute = await ensureAttributeSupportsOptions(filters.attributeId);

    const result = await repository.listOptionsByAttributeId(filters);

    return {
        attribute: {
            id: attribute.id,
            name: attribute.name,
            dataType: attribute.dataType,
        },
        items: result.items,
        pagination: result.pagination,
    };
};

export const getOptionsSummary = async (attributeId: string) => {
    const attribute = await ensureAttributeSupportsOptions(attributeId);

    const summary = await repository.getOptionsSummary(attributeId);

    return {
        attribute: {
            id: attribute.id,
            name: attribute.name,
            dataType: attribute.dataType,
        },
        summary,
    };
};

export const createOption = async (
    attributeId: string,
    payload: CreateCategoryAttributeOptionInput
) => {
    await ensureAttributeSupportsOptions(attributeId);

    const existing = await repository.findOptionByValueWithinAttribute({
        attributeId,
        value: payload.value,
    });

    if (existing) {
        throw new AppError("Option value already exists for this attribute", 409);
    }

    return repository.createOption(attributeId, payload);
};

export const updateOption = async (
    id: string,
    payload: UpdateCategoryAttributeOptionInput
) => {
    const existing = await repository.findOptionById(id);

    if (!existing) {
        throw new AppError("Option not found", 404);
    }

    if (
        existing.attribute.dataType !== "SELECT" &&
        existing.attribute.dataType !== "MULTI_SELECT"
    ) {
        throw new AppError(
            "Options are only allowed for SELECT or MULTI_SELECT attributes",
            400
        );
    }

    const duplicate = await repository.findOptionByValueWithinAttribute({
        attributeId: existing.attributeId,
        value: payload.value ?? existing.value,
        excludeId: id,
    });

    if (duplicate) {
        throw new AppError("Option value already exists for this attribute", 409);
    }

    return repository.updateOption(id, payload);
};

export const deleteOption = async (id: string) => {
    const existing = await repository.findOptionById(id);

    if (!existing) {
        throw new AppError("Option not found", 404);
    }

    const usageCount = await repository.countValueUsage(id);

    if (usageCount > 0) {
        throw new AppError(
            "Cannot delete option because it is used in listing values",
            400
        );
    }

    return repository.deleteOption(id);
};