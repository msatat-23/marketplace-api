import { z } from "zod";
import {
    CategoryAttributeDataType,
    CategoryAttributeReferenceSource,
} from "../../generated/prisma/client";

const uuidNullableOptional = z.string().uuid().nullable().optional();

export const categoryAttributeIdParamSchema = z.object({
    id: z.string().uuid(),
});

export const categoryIdParamSchema = z.object({
    categoryId: z.string().uuid(),
});

export const storeCategoryIdParamSchema = z.object({
    storeCategoryId: z.string().uuid(),
});

export const createCategoryAttributeSchema = z
    .object({
        categoryId: uuidNullableOptional,
        storeCategoryId: uuidNullableOptional,
        name: z.string().trim().min(2).max(100),
        dataType: z.nativeEnum(CategoryAttributeDataType),
        referenceSource: z.nativeEnum(CategoryAttributeReferenceSource).optional(),
        dependsOnAttrId: uuidNullableOptional,
        unit: z.string().trim().min(1).max(30).optional(),
        placeholder: z.string().trim().min(1).max(255).optional(),
        helpText: z.string().trim().min(1).max(500).optional(),
        isRequired: z.boolean().optional(),
        isFilterable: z.boolean().optional(),
        isSortable: z.boolean().optional(),
        showInCard: z.boolean().optional(),
        sortOrder: z.number().int().min(0).optional(),
        isActive: z.boolean().optional(),
    })
    .superRefine((data, ctx) => {
        const hasCategory = !!data.categoryId;
        const hasStoreCategory = !!data.storeCategoryId;

        if (hasCategory === hasStoreCategory) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Exactly one of categoryId or storeCategoryId must be provided",
                path: ["categoryId"],
            });
        }

        const isReferenceType = data.dataType === "REFERENCE";

        if (isReferenceType && !data.referenceSource) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "referenceSource is required when dataType is REFERENCE",
                path: ["referenceSource"],
            });
        }

        if (!isReferenceType && data.referenceSource) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "referenceSource is only allowed when dataType is REFERENCE",
                path: ["referenceSource"],
            });
        }
    });

export const updateCategoryAttributeSchema = z
    .object({
        name: z.string().trim().min(2).max(100).optional(),
        dataType: z.nativeEnum(CategoryAttributeDataType).optional(),
        referenceSource: z.nativeEnum(CategoryAttributeReferenceSource).nullable().optional(),
        dependsOnAttrId: z.string().uuid().nullable().optional(),
        unit: z.string().trim().min(1).max(30).nullable().optional(),
        placeholder: z.string().trim().min(1).max(255).nullable().optional(),
        helpText: z.string().trim().min(1).max(500).nullable().optional(),
        isRequired: z.boolean().optional(),
        isFilterable: z.boolean().optional(),
        isSortable: z.boolean().optional(),
        showInCard: z.boolean().optional(),
        sortOrder: z.number().int().min(0).optional(),
        isActive: z.boolean().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: "At least one field is required",
    });