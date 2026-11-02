export type CreateStoreCategoryInput = {
    parentId?: string | null;
    name: string;
    description: string;
    iconUrl: string;
    sortOrder?: number;
    isActive?: boolean;
};

export type UpdateStoreCategoryInput = {
    parentId?: string | null;
    name?: string;
    description?: string;
    iconUrl?: string;
    sortOrder?: number;
    isActive?: boolean;
};