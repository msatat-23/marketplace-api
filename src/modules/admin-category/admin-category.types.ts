export type AdminCategoryListFilters = {
    search?: string;
    parentFilter?: "ALL" | "ROOT" | "CHILD";
    parentId?: string;
    isActive?: boolean;
    showOnHome?: boolean;
    page?: number;
    limit?: number;
    sortBy?: "name" | "createdAt" | "sortOrder";
    sortOrder?: "asc" | "desc";
};

export type CreateAdminCategoryInput = {
    parentId?: string | null;
    name: string;
    description: string;
    showOnHome?: boolean;
    homeSortOrder?: number;
    sortOrder?: number;
    isActive?: boolean;
};

export type UpdateAdminCategoryInput = {
    parentId?: string | null;
    name?: string;
    description?: string;
    iconUrl?: string;
    showOnHome?: boolean;
    homeSortOrder?: number;
    sortOrder?: number;
    isActive?: boolean;
};

export type ToggleAdminCategoryActiveInput = {
    isActive: boolean;
};

export type SearchCategoriesOptionsInput = {
    q?: string;
    limit?: number;
    excludeId?: string;
    onlyActive?: boolean;
};