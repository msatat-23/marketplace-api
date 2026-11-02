import { prisma } from "../../lib/prisma";
import {
    CreateCategoryAttributeInput,
    UpdateCategoryAttributeInput,
} from "./category-attribute.types";

export const findCategoryById = async (id: string) => {
    return prisma.category.findUnique({ where: { id } });
};

export const findStoreCategoryById = async (id: string) => {
    return prisma.storeCategory.findUnique({ where: { id } });
};

export const findAttributeById = async (id: string) => {
    return prisma.categoryAttribute.findUnique({
        where: { id },
        include: {
            category: true,
            storeCategory: true,
            dependsOnAttr: true,
            dependentAttrs: true,
            categoryAttributeOptions: {
                orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
            },
        },
    });
};

export const listAttributesByCategoryId = async (categoryId: string) => {
    return prisma.categoryAttribute.findMany({
        where: { categoryId },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        include: {
            categoryAttributeOptions: {
                where: { isActive: true },
                orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
            },
            dependsOnAttr: true,
        },
    });
};

export const listAttributesByStoreCategoryId = async (storeCategoryId: string) => {
    return prisma.categoryAttribute.findMany({
        where: { storeCategoryId },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        include: {
            categoryAttributeOptions: {
                where: { isActive: true },
                orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
            },
            dependsOnAttr: true,
        },
    });
};

export const findAttributeByNameWithinOwner = async (input: {
    categoryId?: string | null;
    storeCategoryId?: string | null;
    name: string;
    excludeId?: string;
}) => {
    return prisma.categoryAttribute.findFirst({
        where: {
            categoryId: input.categoryId ?? undefined,
            storeCategoryId: input.storeCategoryId ?? undefined,
            name: {
                equals: input.name.trim(),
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

export const createAttribute = async (payload: CreateCategoryAttributeInput) => {
    return prisma.categoryAttribute.create({
        data: {
            categoryId: payload.categoryId ?? null,
            storeCategoryId: payload.storeCategoryId ?? null,
            name: payload.name.trim(),
            dataType: payload.dataType,
            referenceSource: payload.referenceSource,
            dependsOnAttrId: payload.dependsOnAttrId ?? null,
            unit: payload.unit,
            placeholder: payload.placeholder,
            helpText: payload.helpText,
            isRequired: payload.isRequired ?? false,
            isFilterable: payload.isFilterable ?? false,
            isSortable: payload.isSortable ?? false,
            showInCard: payload.showInCard ?? false,
            sortOrder: payload.sortOrder ?? 0,
            isActive: payload.isActive ?? true,
        },
        include: {
            category: true,
            storeCategory: true,
            dependsOnAttr: true,
            categoryAttributeOptions: true,
        },
    });
};

export const updateAttribute = async (
    id: string,
    payload: UpdateCategoryAttributeInput
) => {
    return prisma.categoryAttribute.update({
        where: { id },
        data: {
            name: payload.name?.trim(),
            dataType: payload.dataType,
            referenceSource:
                payload.referenceSource === undefined ? undefined : payload.referenceSource,
            dependsOnAttrId:
                payload.dependsOnAttrId === undefined ? undefined : payload.dependsOnAttrId,
            unit: payload.unit === undefined ? undefined : payload.unit,
            placeholder: payload.placeholder === undefined ? undefined : payload.placeholder,
            helpText: payload.helpText === undefined ? undefined : payload.helpText,
            isRequired: payload.isRequired,
            isFilterable: payload.isFilterable,
            isSortable: payload.isSortable,
            showInCard: payload.showInCard,
            sortOrder: payload.sortOrder,
            isActive: payload.isActive,
        },
        include: {
            category: true,
            storeCategory: true,
            dependsOnAttr: true,
            categoryAttributeOptions: true,
        },
    });
};

export const deleteAttribute = async (id: string) => {
    return prisma.categoryAttribute.delete({
        where: { id },
    });
};