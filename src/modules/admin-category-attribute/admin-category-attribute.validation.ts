import { z } from "zod";
import {
    CategoryAttributeDataType,
    CategoryAttributeReferenceSource,
} from "../../generated/prisma/client";

export const adminCategoryAttributeIdParamSchema = z.object({
    id: z.uuid(),
});

export const adminCategoryIdParamSchema = z.object({
    categoryId: z.uuid(),
});

export const listAdminCategoryAttributesQuerySchema = z.object({
    search: z.string().trim().optional(),
    dataType: z.enum(CategoryAttributeDataType).optional(),
    isActive: z
        .enum(["true", "false"])
        .transform((value) => value === "true")
        .optional(),
    isRequired: z
        .enum(["true", "false"])
        .transform((value) => value === "true")
        .optional(),
    isFilterable: z
        .enum(["true", "false"])
        .transform((value) => value === "true")
        .optional(),
    isSortable: z
        .enum(["true", "false"])
        .transform((value) => value === "true")
        .optional(),
    showInCard: z
        .enum(["true", "false"])
        .transform((value) => value === "true")
        .optional(),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    sortBy: z.enum(["name", "sortOrder", "createdAt"]).optional(),
    sortOrder: z.enum(["asc", "desc"]).optional(),
});

export const createAdminCategoryAttributeSchema = z.object({
    categoryId: z.uuid(),
    name: z.string().trim().min(2).max(100),
    dataType: z.enum(CategoryAttributeDataType),
    referenceSource: z.enum(CategoryAttributeReferenceSource).nullable().optional(),
    dependsOnAttrId: z.uuid().nullable().optional(),
    unit: z.string().trim().max(50).nullable().optional(),
    isRequired: z.boolean().optional(),
    isFilterable: z.boolean().optional(),
    isSortable: z.boolean().optional(),
    showInCard: z.boolean().optional(),
    sortOrder: z.number().int().min(0).optional(),
    isActive: z.boolean().optional(),
});

export const updateAdminCategoryAttributeSchema = z.object({
    name: z.string().trim().min(2).max(100).optional(),
    dataType: z.enum(CategoryAttributeDataType).optional(),
    referenceSource: z.enum(CategoryAttributeReferenceSource).nullable().optional(),
    dependsOnAttrId: z.uuid().nullable().optional(),
    unit: z.string().trim().max(50).nullable().optional(),
    isRequired: z.boolean().optional(),
    isFilterable: z.boolean().optional(),
    isSortable: z.boolean().optional(),
    showInCard: z.boolean().optional(),
    sortOrder: z.number().int().min(0).optional(),
    isActive: z.boolean().optional(),
});

export const toggleAdminCategoryAttributeActiveSchema = z.object({
    isActive: z.boolean(),
});