import { prisma } from "../../lib/prisma";
import { Prisma } from "../../generated/prisma/client";
import type {
    AdminCategoryAttributeListFilters,
    CreateAdminCategoryAttributeInput,
    ToggleAdminCategoryAttributeActiveInput,
    UpdateAdminCategoryAttributeInput,
} from "./admin-category-attribute.types";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

export const listCategoryAttributes = async (
    filters: AdminCategoryAttributeListFilters
) => {
    const page = filters.page ?? DEFAULT_PAGE;
    const limit = filters.limit ?? DEFAULT_LIMIT;
    const skip = (page - 1) * limit;

    const where: Prisma.CategoryAttributeWhereInput = {
        categoryId: filters.categoryId,
    };

    if (filters.search) {
        where.name = {
            contains: filters.search,
            mode: "insensitive",
        };
    }

    if (filters.dataType) {
        where.dataType = filters.dataType;
    }

    if (typeof filters.isActive === "boolean") {
        where.isActive = filters.isActive;
    }

    if (typeof filters.isRequired === "boolean") {
        where.isRequired = filters.isRequired;
    }

    if (typeof filters.isFilterable === "boolean") {
        where.isFilterable = filters.isFilterable;
    }

    if (typeof filters.isSortable === "boolean") {
        where.isSortable = filters.isSortable;
    }

    if (typeof filters.showInCard === "boolean") {
        where.showInCard = filters.showInCard;
    }

    const sortBy = filters.sortBy ?? "sortOrder";
    const sortOrder = filters.sortOrder ?? "asc";

    const orderBy: Prisma.CategoryAttributeOrderByWithRelationInput =
        sortBy === "name"
            ? { name: sortOrder }
            : sortBy === "createdAt"
                ? { createdAt: sortOrder }
                : { sortOrder: sortOrder };

    const [items, total] = await Promise.all([
        prisma.categoryAttribute.findMany({
            where,
            skip,
            take: limit,
            orderBy,
            include: {
                dependsOnAttr: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                categoryAttributeOptions: {
                    select: {
                        id: true,
                    },
                },
            },
        }),
        prisma.categoryAttribute.count({
            where,
        }),
    ]);

    return {
        items,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
};

export const getCategoryAttributesSummary = async (categoryId: string) => {
    const [totalAttributes, activeAttributes, requiredAttributes, filterableAttributes] =
        await Promise.all([
            prisma.categoryAttribute.count({
                where: { categoryId },
            }),
            prisma.categoryAttribute.count({
                where: {
                    categoryId,
                    isActive: true,
                },
            }),
            prisma.categoryAttribute.count({
                where: {
                    categoryId,
                    isRequired: true,
                },
            }),
            prisma.categoryAttribute.count({
                where: {
                    categoryId,
                    isFilterable: true,
                },
            }),
        ]);

    return {
        totalAttributes,
        activeAttributes,
        requiredAttributes,
        filterableAttributes,
    };
};

export const findCategoryAttributeById = async (id: string) => {
    return prisma.categoryAttribute.findUnique({
        where: { id },
        include: {
            dependsOnAttr: {
                select: {
                    id: true,
                    name: true,
                },
            },
            categoryAttributeOptions: {
                select: {
                    id: true,
                },
            },
        },
    });
};

export const createCategoryAttribute = async (
    payload: CreateAdminCategoryAttributeInput
) => {
    return prisma.categoryAttribute.create({
        data: {
            categoryId: payload.categoryId,
            name: payload.name,
            dataType: payload.dataType,
            referenceSource: payload.referenceSource ?? null,
            dependsOnAttrId: payload.dependsOnAttrId ?? null,
            unit: payload.unit ?? null,
            isRequired: payload.isRequired ?? false,
            isFilterable: payload.isFilterable ?? false,
            isSortable: payload.isSortable ?? false,
            showInCard: payload.showInCard ?? false,
            sortOrder: payload.sortOrder ?? 0,
            isActive: payload.isActive ?? true,
        },
        include: {
            dependsOnAttr: {
                select: {
                    id: true,
                    name: true,
                },
            },
            categoryAttributeOptions: {
                select: {
                    id: true,
                },
            },
        },
    });
};

export const updateCategoryAttribute = async (
    id: string,
    payload: UpdateAdminCategoryAttributeInput
) => {
    return prisma.categoryAttribute.update({
        where: { id },
        data: {
            ...(payload.name !== undefined ? { name: payload.name } : {}),
            ...(payload.dataType !== undefined ? { dataType: payload.dataType } : {}),
            ...(payload.referenceSource !== undefined
                ? { referenceSource: payload.referenceSource }
                : {}),
            ...(payload.dependsOnAttrId !== undefined
                ? { dependsOnAttrId: payload.dependsOnAttrId }
                : {}),
            ...(payload.unit !== undefined ? { unit: payload.unit } : {}),
            ...(payload.isRequired !== undefined
                ? { isRequired: payload.isRequired }
                : {}),
            ...(payload.isFilterable !== undefined
                ? { isFilterable: payload.isFilterable }
                : {}),
            ...(payload.isSortable !== undefined
                ? { isSortable: payload.isSortable }
                : {}),
            ...(payload.showInCard !== undefined
                ? { showInCard: payload.showInCard }
                : {}),
            ...(payload.sortOrder !== undefined
                ? { sortOrder: payload.sortOrder }
                : {}),
            ...(payload.isActive !== undefined
                ? { isActive: payload.isActive }
                : {}),
        },
        include: {
            dependsOnAttr: {
                select: {
                    id: true,
                    name: true,
                },
            },
            categoryAttributeOptions: {
                select: {
                    id: true,
                },
            },
        },
    });
};

export const toggleCategoryAttributeActive = async (
    id: string,
    payload: ToggleAdminCategoryAttributeActiveInput
) => {
    return prisma.categoryAttribute.update({
        where: { id },
        data: {
            isActive: payload.isActive,
        },
    });
};

export const findCategoryAttributeByName = async (
    categoryId: string,
    name: string,
    excludeId?: string
) => {
    return prisma.categoryAttribute.findFirst({
        where: {
            categoryId,
            name,
            ...(excludeId
                ? {
                    id: {
                        not: excludeId,
                    },
                }
                : {}),
        },
    });
};

export const findCategoryById = async (categoryId: string) => {
    return prisma.category.findUnique({
        where: { id: categoryId },
        select: {
            id: true,
            name: true,
            isActive: true,
        },
    });
};