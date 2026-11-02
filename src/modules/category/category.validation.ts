import { z } from "zod";

export const categoryIdParamSchema = z.object({
    id: z.string().uuid(),
});

export const createCategorySchema = z.object({
    parentId: z.string().uuid().nullable().optional(),
    name: z.string().trim().min(2).max(100),
    description: z.string().trim().min(3).max(1000),
    iconUrl: z.string().trim().url(),
    sortOrder: z.number().int().min(0).optional(),
    isActive: z.boolean().optional(),
    showOnHome: z.boolean().optional(),
    homeSortOrder: z.number().int().positive().optional()
});

export const updateCategorySchema = z
    .object({
        parentId: z.string().uuid().nullable().optional(),
        name: z.string().trim().min(2).max(100).optional(),
        description: z.string().trim().min(3).max(1000).optional(),
        iconUrl: z.string().trim().url().optional(),
        sortOrder: z.number().int().min(0).optional(),
        isActive: z.boolean().optional(),
        showOnHome: z.boolean().optional(),
        homeSortOrder: z.number().int().positive().optional()
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: "At least one field is required",
    });