import {
    CategoryAttributeDataType,
    CategoryAttributeReferenceSource,
} from "../../generated/prisma/client";

export type AdminCategoryAttributeListFilters = {
    categoryId: string;
    search?: string;
    dataType?: CategoryAttributeDataType;
    isActive?: boolean;
    isRequired?: boolean;
    isFilterable?: boolean;
    isSortable?: boolean;
    showInCard?: boolean;
    page?: number;
    limit?: number;
    sortBy?: "name" | "sortOrder" | "createdAt";
    sortOrder?: "asc" | "desc";
};

export type CreateAdminCategoryAttributeInput = {
    categoryId: string;
    name: string;
    dataType: CategoryAttributeDataType;
    referenceSource?: CategoryAttributeReferenceSource | null;
    dependsOnAttrId?: string | null;
    unit?: string | null;
    isRequired?: boolean;
    isFilterable?: boolean;
    isSortable?: boolean;
    showInCard?: boolean;
    sortOrder?: number;
    isActive?: boolean;
};

export type UpdateAdminCategoryAttributeInput = {
    name?: string;
    dataType?: CategoryAttributeDataType;
    referenceSource?: CategoryAttributeReferenceSource | null;
    dependsOnAttrId?: string | null;
    unit?: string | null;
    isRequired?: boolean;
    isFilterable?: boolean;
    isSortable?: boolean;
    showInCard?: boolean;
    sortOrder?: number;
    isActive?: boolean;
};

export type ToggleAdminCategoryAttributeActiveInput = {
    isActive: boolean;
};