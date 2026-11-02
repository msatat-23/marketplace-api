export type CreateCategoryAttributeOptionInput = {
    value: string;
    sortOrder?: number;
    isActive?: boolean;
};

export type UpdateCategoryAttributeOptionInput = {
    value?: string;
    sortOrder?: number;
    isActive?: boolean;
};

export type CategoryAttributeOptionListFilters = {
    attributeId: string;
    search?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
    sortBy?: "value" | "sortOrder" | "createdAt";
    sortOrder?: "asc" | "desc";
};