import { z } from "zod";

export const adminCategoryIdParamSchema = z.object({
    id: z.uuid(),
});

export const listAdminCategoriesQuerySchema = z.object({
    search: z.string().trim().optional(),
    parentFilter: z.enum(["ALL", "ROOT", "CHILD"]).optional(),
    parentId: z.uuid().optional(),
    isActive: z
        .enum(["true", "false"])
        .transform((value) => value === "true")
        .optional(),
    showOnHome: z
        .enum(["true", "false"])
        .transform((value) => value === "true")
        .optional(),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    sortBy: z.enum(["name", "createdAt", "sortOrder"]).optional(),
    sortOrder: z.enum(["asc", "desc"]).optional(),
});

export const createAdminCategorySchema = z.object({
    parentId: z.uuid().nullable().optional(),
    name: z.string().trim().min(2).max(100),
    description: z.string().trim().min(2).max(1000),
    showOnHome: z.boolean().optional(),
    homeSortOrder: z.number().int().min(0).optional(),
    sortOrder: z.number().int().min(0).optional(),
    isActive: z.boolean().optional(),
});

export const updateAdminCategorySchema = z.object({
    parentId: z.uuid().nullable().optional(),
    name: z.string().trim().min(2).max(100).optional(),
    description: z.string().trim().min(2).max(1000).optional(),
    iconUrl: z.string().trim().min(1).optional(),
    showOnHome: z.boolean().optional(),
    homeSortOrder: z.number().int().min(0).optional(),
    sortOrder: z.number().int().min(0).optional(),
    isActive: z.boolean().optional(),
});

export const toggleAdminCategoryActiveSchema = z.object({
    isActive: z.boolean(),
});

export const searchCategoriesOptionsQuerySchema = z.object({
    q: z.string().trim().optional(),
    limit: z.coerce.number().int().min(1).max(50).optional(),
    excludeId: z.string().uuid().optional(),
    onlyActive: z
        .enum(["true", "false"])
        .transform((value) => value === "true")
        .optional(),
});