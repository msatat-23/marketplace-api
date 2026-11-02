import { prisma } from "../../lib/prisma";
import { Prisma } from "../../generated/prisma/client";
import type {
    AdminCategoryListFilters,
    CreateAdminCategoryInput,
    SearchCategoriesOptionsInput,
    ToggleAdminCategoryActiveInput,
    UpdateAdminCategoryInput,
} from "./admin-category.types";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

export const listCategories = async (
    filters: AdminCategoryListFilters = {}
) => {
    const page = filters.page ?? DEFAULT_PAGE;
    const limit = filters.limit ?? DEFAULT_LIMIT;
    const skip = (page - 1) * limit;

    const where: Prisma.CategoryWhereInput = {};

    if (filters.search) {
        where.name = {
            contains: filters.search,
            mode: "insensitive",
        };
    }

    if (filters.parentFilter === "ROOT") {
        where.parentId = null;
    }

    if (filters.parentFilter === "CHILD") {
        where.parentId = {
            not: null,
        };
    }

    if (filters.parentId) {
        where.parentId = filters.parentId;
    }

    if (typeof filters.isActive === "boolean") {
        where.isActive = filters.isActive;
    }

    if (typeof filters.showOnHome === "boolean") {
        where.showOnHome = filters.showOnHome;
    }

    const sortBy = filters.sortBy ?? "sortOrder";
    const sortOrder = filters.sortOrder ?? "asc";

    const orderBy: Prisma.CategoryOrderByWithRelationInput =
        sortBy === "name"
            ? { name: sortOrder }
            : sortBy === "createdAt"
                ? { createdAt: sortOrder }
                : { sortOrder: sortOrder };

    const [items, total] = await Promise.all([
        prisma.category.findMany({
            where,
            skip,
            take: limit,
            orderBy,
            include: {
                parent: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                categories: {
                    select: {
                        id: true,
                    },
                },
                categoryAttributes: {
                    select: {
                        id: true,
                    },
                },
            },
        }),
        prisma.category.count({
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

export const getCategoriesSummary = async () => {
    const [totalCategories, rootCategories, activeCategories, showOnHomeCategories] =
        await Promise.all([
            prisma.category.count(),
            prisma.category.count({
                where: {
                    parentId: null,
                },
            }),
            prisma.category.count({
                where: {
                    isActive: true,
                },
            }),
            prisma.category.count({
                where: {
                    showOnHome: true,
                },
            }),
        ]);

    return {
        totalCategories,
        rootCategories,
        activeCategories,
        showOnHomeCategories,
    };
};

export const findCategoryById = async (id: string) => {
    return prisma.category.findUnique({
        where: { id },
        include: {
            parent: {
                select: {
                    id: true,
                    name: true,
                },
            },
            categories: {
                select: {
                    id: true,
                    name: true,
                    isActive: true,
                },
            },
            categoryAttributes: {
                select: {
                    id: true,
                    name: true,
                    isActive: true,
                },
            },
        },
    });
};

export const createCategory = async (payload: CreateAdminCategoryInput) => {
    return prisma.category.create({
        data: {
            parentId: payload.parentId ?? null,
            name: payload.name,
            description: payload.description,
            showOnHome: payload.showOnHome ?? false,
            homeSortOrder: payload.homeSortOrder ?? 0,
            sortOrder: payload.sortOrder ?? 0,
            isActive: payload.isActive ?? true,
        },
        include: {
            parent: {
                select: {
                    id: true,
                    name: true,
                },
            },
        },
    });
};

export const updateCategory = async (
    id: string,
    payload: UpdateAdminCategoryInput
) => {
    return prisma.category.update({
        where: { id },
        data: {
            ...(payload.parentId !== undefined ? { parentId: payload.parentId } : {}),
            ...(payload.name !== undefined ? { name: payload.name } : {}),
            ...(payload.description !== undefined
                ? { description: payload.description }
                : {}),
            ...(payload.iconUrl !== undefined ? { iconUrl: payload.iconUrl } : {}),
            ...(payload.showOnHome !== undefined
                ? { showOnHome: payload.showOnHome }
                : {}),
            ...(payload.homeSortOrder !== undefined
                ? { homeSortOrder: payload.homeSortOrder }
                : {}),
            ...(payload.sortOrder !== undefined
                ? { sortOrder: payload.sortOrder }
                : {}),
            ...(payload.isActive !== undefined ? { isActive: payload.isActive } : {}),
        },
        include: {
            parent: {
                select: {
                    id: true,
                    name: true,
                },
            },
        },
    });
};

export const toggleCategoryActive = async (
    id: string,
    payload: ToggleAdminCategoryActiveInput
) => {
    return prisma.category.update({
        where: { id },
        data: {
            isActive: payload.isActive,
        },
    });
};

export const findSiblingCategoryByName = async (
    name: string,
    parentId?: string | null,
    excludeId?: string
) => {
    return prisma.category.findFirst({
        where: {
            name,
            parentId: parentId ?? null,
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

export const findChildrenByParentId = async (parentId: string) => {
    return prisma.category.findMany({
        where: {
            parentId,
        },
        select: {
            id: true,
            isActive: true,
        },
    });
};

export const searchCategoriesOptions = async (
    input: SearchCategoriesOptionsInput
) => {
    return prisma.category.findMany({
        where: {
            ...(input.q
                ? {
                    name: {
                        contains: input.q,
                        mode: "insensitive",
                    },
                }
                : {}),
            ...(input.excludeId
                ? {
                    id: {
                        not: input.excludeId,
                    },
                }
                : {}),
            ...(typeof input.onlyActive === "boolean"
                ? {
                    isActive: input.onlyActive,
                }
                : {}),
        },
        orderBy: [{ parentId: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
        take: input.limit ?? 20,
        select: {
            id: true,
            name: true,
            parentId: true,
            isActive: true,
        },
    });
};