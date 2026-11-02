import { prisma } from "../../lib/prisma";
import {
    CreateCategoryInput,
    UpdateCategoryInput,
    CategoryTreeNode,
} from "./category.types";

const mapCategoryToTreeNode = async (
    category: {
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
        _count?: {
            categories?: number;
            categoryAttributes?: number;
            listings?: number;
        };
    }
): Promise<CategoryTreeNode> => {
    const childrenCount = category._count?.categories ?? 0;
    const directListingsCount = category._count?.listings ?? 0;

    const descendants = await prisma.category.findMany({
        where: {
            isActive: true,
        },
        select: {
            id: true,
            parentId: true,
        },
    });

    const descendantsMap = new Map<string | null, string[]>();

    for (const item of descendants) {
        const bucket = descendantsMap.get(item.parentId) ?? [];
        bucket.push(item.id);
        descendantsMap.set(item.parentId, bucket);
    }

    const allDescendantIds: string[] = [];
    const stack = [...(descendantsMap.get(category.id) ?? [])];

    while (stack.length > 0) {
        const currentId = stack.pop()!;
        allDescendantIds.push(currentId);
        const children = descendantsMap.get(currentId) ?? [];
        stack.push(...children);
    }

    const nestedListingsCount = allDescendantIds.length
        ? await prisma.listing.count({
            where: {
                categoryId: {
                    in: allDescendantIds,
                },
                status: "PUBLISHED",
            },
        })
        : 0;

    return {
        id: category.id,
        parentId: category.parentId,
        name: category.name,
        description: category.description,
        iconUrl: category.iconUrl,
        sortOrder: category.sortOrder,
        homeSortOrder: category.homeSortOrder,
        showOnHome: category.showOnHome,
        isActive: category.isActive,
        createdAt: category.createdAt,
        updatedAt: category.updatedAt,
        childrenCount,
        listingsCount: directListingsCount + nestedListingsCount,
        hasChildren: childrenCount > 0,
        hasAttributes: (category._count?.categoryAttributes ?? 0) > 0,
        isLeaf: childrenCount === 0,
    };
};

export const findRootCategories = async () => {
    const categories = await prisma.category.findMany({
        where: {
            parentId: null,
            isActive: true,
        },
        orderBy: [{ homeSortOrder: "asc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
        include: {
            _count: {
                select: {
                    categories: {
                        where: {
                            isActive: true,
                        },
                    },
                    categoryAttributes: {
                        where: {
                            isActive: true,
                        },
                    },
                    listings: {
                        where: {
                            status: "PUBLISHED",
                        },
                    },
                },
            },
        },
    });

    return Promise.all(categories.map(mapCategoryToTreeNode));
};

export const findHomeRootCategories = async () => {
    const categories = await prisma.category.findMany({
        where: {
            parentId: null,
            isActive: true,
            showOnHome: true,
        },
        orderBy: [{ homeSortOrder: "asc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
        include: {
            _count: {
                select: {
                    categories: {
                        where: {
                            isActive: true,
                        },
                    },
                    categoryAttributes: {
                        where: {
                            isActive: true,
                        },
                    },
                    listings: {
                        where: {
                            status: "PUBLISHED",
                        },
                    },
                },
            },
        },
    });

    return Promise.all(categories.map(mapCategoryToTreeNode));
};

export const findCategoryChildren = async (parentId: string) => {
    const categories = await prisma.category.findMany({
        where: {
            parentId,
            isActive: true,
        },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        include: {
            _count: {
                select: {
                    categories: {
                        where: {
                            isActive: true,
                        },
                    },
                    categoryAttributes: {
                        where: {
                            isActive: true,
                        },
                    },
                    listings: {
                        where: {
                            status: "PUBLISHED",
                        },
                    },
                },
            },
        },
    });

    return Promise.all(categories.map(mapCategoryToTreeNode));
};

export const findCategoryById = async (id: string) => {
    return prisma.category.findUnique({
        where: { id },
        include: {
            parent: true,
            categories: {
                where: {
                    isActive: true,
                },
            },
            categoryAttributes: {
                where: {
                    isActive: true,
                },
            },
            _count: {
                select: {
                    categories: {
                        where: {
                            isActive: true,
                        },
                    },
                    categoryAttributes: {
                        where: {
                            isActive: true,
                        },
                    },
                    listings: {
                        where: {
                            status: "PUBLISHED",
                        },
                    },
                },
            },
        },
    });
};

export const findCategoryTreeNodeById = async (id: string) => {
    const category = await prisma.category.findUnique({
        where: { id },
        include: {
            _count: {
                select: {
                    categories: {
                        where: {
                            isActive: true,
                        },
                    },
                    categoryAttributes: {
                        where: {
                            isActive: true,
                        },
                    },
                    listings: {
                        where: {
                            status: "PUBLISHED",
                        },
                    },
                },
            },
        },
    });

    if (!category) {
        return null;
    }

    return mapCategoryToTreeNode(category);
};

export const createCategory = async (
    payload: CreateCategoryInput
) => {
    return prisma.category.create({
        data: {
            parentId: payload.parentId ?? null,
            name: payload.name,
            description: payload.description ?? null,
            iconUrl: payload.iconUrl,
            sortOrder: payload.sortOrder ?? 0,
            isActive: payload.isActive ?? true,
            showOnHome: payload.showOnHome ?? false,
            homeSortOrder: payload.homeSortOrder ?? 0,
        },
        include: {
            parent: true,
            categories: true,
            categoryAttributes: true,
        },
    });
};

export const updateCategory = async (
    id: string,
    payload: UpdateCategoryInput
) => {
    return prisma.category.update({
        where: { id },
        data: {
            parentId:
                payload.parentId === undefined ? undefined : payload.parentId,
            name: payload.name,
            description: payload.description,
            iconUrl: payload.iconUrl,
            sortOrder: payload.sortOrder,
            isActive: payload.isActive,
            showOnHome: payload.showOnHome,
            homeSortOrder: payload.homeSortOrder,
        },
        include: {
            parent: true,
            categories: true,
            categoryAttributes: true,
        },
    });
};

export const deleteCategory = async (id: string) => {
    return prisma.category.delete({
        where: { id },
    });
};