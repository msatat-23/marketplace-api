export type CreateCategoryInput = {
    parentId?: string | null;
    name: string;
    description?: string | null;
    iconUrl?: string | null;
    sortOrder?: number;
    isActive?: boolean;
    showOnHome?: boolean;
    homeSortOrder?: number;
};

export type UpdateCategoryInput = Partial<CreateCategoryInput>;

export type CategoryTreeNode = {
    id: string;
    parentId: string | null;
    name: string;
    description: string | null;
    iconUrl: string | null;
    sortOrder: number;
    homeSortOrder: number;
    showOnHome: boolean;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    childrenCount: number;
    listingsCount: number;
    hasChildren: boolean;
    hasAttributes: boolean;
    isLeaf: boolean;
};