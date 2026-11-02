import { z } from "zod";

export const searchGovernoratesQuerySchema = z.object({
    q: z.string().trim().max(100).optional().default(""),
    limit: z.coerce.number().int().min(1).max(50).optional().default(20),
});

export const searchCitiesQuerySchema = z.object({
    q: z.string().trim().max(100).optional().default(""),
    limit: z.coerce.number().int().min(1).max(50).optional().default(20),
    governorateId: z.string().uuid().optional(),
});

export const searchRegionsQuerySchema = z.object({
    q: z.string().trim().max(100).optional().default(""),
    limit: z.coerce.number().int().min(1).max(50).optional().default(20),
    cityId: z.string().uuid().optional(),
});

export type SearchGovernoratesQueryInput = z.infer<
    typeof searchGovernoratesQuerySchema
>;

export type SearchCitiesQueryInput = z.infer<typeof searchCitiesQuerySchema>;

export type SearchRegionsQueryInput = z.infer<typeof searchRegionsQuerySchema>;