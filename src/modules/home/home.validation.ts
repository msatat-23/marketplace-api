// home.validation.ts
import { z } from "zod";

export const categoryIdParamSchema = z.object({
    categoryId: z.string().uuid(),
});

export const homeFeedQuerySchema = z.object({
    sectionLimit: z.coerce.number().int().min(1).max(30).default(10),
    itemLimit: z.coerce.number().int().min(1).max(30).default(10),
    cityId: z.string().uuid().optional(),
});

export const homeSectionListingsQuerySchema = z.object({
    limit: z.coerce.number().int().min(1).max(30).default(10),
    cursor: z.string().min(1).optional(),
    cityId: z.string().uuid().optional(),
});