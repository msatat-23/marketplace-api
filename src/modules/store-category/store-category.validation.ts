import { z } from "zod";

export const storeIdParamSchema = z.object({
    storeId: z.string().uuid(),
});

export const storeCategoryIdParamSchema = z.object({
    id: z.string().uuid(),
    storeId: z.string().uuid(),
});

export const createStoreCategorySchema = z.object({
    parentId: z.string().uuid().nullable().optional(),
    name: z.string().trim().min(2).max(100),
    description: z.string().trim().min(3).max(1000),
    iconUrl: z.string().trim().url(),
    sortOrder: z.number().int().min(0).optional(),
    isActive: z.boolean().optional(),
});

export const updateStoreCategorySchema = z
    .object({
        parentId: z.string().uuid().nullable().optional(),
        name: z.string().trim().min(2).max(100).optional(),
        description: z.string().trim().min(3).max(1000).optional(),
        iconUrl: z.string().trim().url().optional(),
        sortOrder: z.number().int().min(0).optional(),
        isActive: z.boolean().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: "At least one field is required",
    });