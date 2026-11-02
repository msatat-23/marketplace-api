import { prisma } from "../../lib/prisma";
import { Prisma } from "../../generated/prisma/client";
import {
    CreateCategoryAttributeOptionInput,
    UpdateCategoryAttributeOptionInput,
    CategoryAttributeOptionListFilters,
} from "./category-attribute-option.types";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

export const findAttributeById = async (attributeId: string) => {
    return prisma.categoryAttribute.findUnique({
        where: { id: attributeId },
        include: {
            category: true,
            storeCategory: true,
            categoryAttributeOptions: {
                orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
            },
        },
    });
};

export const findOptionById = async (id: string) => {
    return prisma.categoryAttributeOption.findUnique({
        where: { id },
        include: {
            attribute: true,
        },
    });
};

export const listOptionsByAttributeId = async (
    filters: CategoryAttributeOptionListFilters
) => {
    const page = filters.page ?? DEFAULT_PAGE;
    const limit = filters.limit ?? DEFAULT_LIMIT;
    const skip = (page - 1) * limit;

    const where: Prisma.CategoryAttributeOptionWhereInput = {
        attributeId: filters.attributeId,
    };

    if (filters.search) {
        where.value = {
            contains: filters.search,
            mode: "insensitive",
        };
    }

    if (typeof filters.isActive === "boolean") {
        where.isActive = filters.isActive;
    }

    const sortBy = filters.sortBy ?? "sortOrder";
    const sortOrder = filters.sortOrder ?? "asc";

    const orderBy: Prisma.CategoryAttributeOptionOrderByWithRelationInput =
        sortBy === "value"
            ? { value: sortOrder }
            : sortBy === "createdAt"
                ? { createdAt: sortOrder }
                : { sortOrder: sortOrder };

    const [items, total] = await Promise.all([
        prisma.categoryAttributeOption.findMany({
            where,
            skip,
            take: limit,
            orderBy,
        }),
        prisma.categoryAttributeOption.count({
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

export const getOptionsSummary = async (attributeId: string) => {
    const [totalOptions, activeOptions] = await Promise.all([
        prisma.categoryAttributeOption.count({
            where: { attributeId },
        }),
        prisma.categoryAttributeOption.count({
            where: {
                attributeId,
                isActive: true,
            },
        }),
    ]);

    return {
        totalOptions,
        activeOptions,
    };
};

export const findOptionByValueWithinAttribute = async (input: {
    attributeId: string;
    value: string;
    excludeId?: string;
}) => {
    return prisma.categoryAttributeOption.findFirst({
        where: {
            attributeId: input.attributeId,
            value: {
                equals: input.value.trim(),
                mode: "insensitive",
            },
            ...(input.excludeId
                ? {
                    NOT: {
                        id: input.excludeId,
                    },
                }
                : {}),
        },
    });
};

export const createOption = async (
    attributeId: string,
    payload: CreateCategoryAttributeOptionInput
) => {
    return prisma.categoryAttributeOption.create({
        data: {
            attributeId,
            value: payload.value.trim(),
            sortOrder: payload.sortOrder ?? 0,
            isActive: payload.isActive ?? true,
        },
        include: {
            attribute: true,
        },
    });
};

export const updateOption = async (
    id: string,
    payload: UpdateCategoryAttributeOptionInput
) => {
    return prisma.categoryAttributeOption.update({
        where: { id },
        data: {
            value: payload.value?.trim(),
            sortOrder: payload.sortOrder,
            isActive: payload.isActive,
        },
        include: {
            attribute: true,
        },
    });
};

export const deleteOption = async (id: string) => {
    return prisma.categoryAttributeOption.delete({
        where: { id },
    });
};

export const countValueUsage = async (optionId: string) => {
    return prisma.listingAttributeValue.count({
        where: { optionId },
    });
};