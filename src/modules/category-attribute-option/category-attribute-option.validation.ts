import { z } from "zod";

export const categoryAttributeOptionIdParamSchema = z.object({
    id: z.string().uuid(),
});

export const attributeIdParamSchema = z.object({
    attributeId: z.string().uuid(),
});

export const listCategoryAttributeOptionsQuerySchema = z.object({
    search: z.string().trim().optional(),
    isActive: z
        .enum(["true", "false"])
        .transform((value) => value === "true")
        .optional(),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    sortBy: z.enum(["value", "sortOrder", "createdAt"]).optional(),
    sortOrder: z.enum(["asc", "desc"]).optional(),
});

export const createCategoryAttributeOptionSchema = z.object({
    value: z.string().trim().min(1).max(100),
    sortOrder: z.number().int().min(0).optional(),
    isActive: z.boolean().optional(),
});

export const updateCategoryAttributeOptionSchema = z
    .object({
        value: z.string().trim().min(1).max(100).optional(),
        sortOrder: z.number().int().min(0).optional(),
        isActive: z.boolean().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: "At least one field is required",
    });