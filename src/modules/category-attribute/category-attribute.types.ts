import {
    CategoryAttributeDataType,
    CategoryAttributeReferenceSource,
} from "../../generated/prisma/client";

export type CreateCategoryAttributeInput = {
    categoryId?: string | null;
    storeCategoryId?: string | null;
    name: string;
    dataType: CategoryAttributeDataType;
    referenceSource?: CategoryAttributeReferenceSource;
    dependsOnAttrId?: string | null;
    unit?: string;
    placeholder?: string;
    helpText?: string;
    isRequired?: boolean;
    isFilterable?: boolean;
    isSortable?: boolean;
    showInCard?: boolean;
    sortOrder?: number;
    isActive?: boolean;
};

export type UpdateCategoryAttributeInput = {
    name?: string;
    dataType?: CategoryAttributeDataType;
    referenceSource?: CategoryAttributeReferenceSource | null;
    dependsOnAttrId?: string | null;
    unit?: string | null;
    placeholder?: string | null;
    helpText?: string | null;
    isRequired?: boolean;
    isFilterable?: boolean;
    isSortable?: boolean;
    showInCard?: boolean;
    sortOrder?: number;
    isActive?: boolean;
};