import { z } from "zod";

export const listingIdParamSchema = z.object({
    listingId: z.string().uuid(),
});

export const listingAttributeValueIdParamSchema = z.object({
    id: z.string().uuid(),
});

export const upsertListingAttributeValueSchema = z.object({
    categoryAttributeId: z.string().uuid(),
    referenceId: z.string().uuid().nullable().optional(),
    valueText: z.string().trim().min(1).max(5000).nullable().optional(),
    valueInt: z.number().int().nullable().optional(),
    valueDecimal: z.number().nullable().optional(),
    valueBoolean: z.boolean().nullable().optional(),
    valueDate: z.string().datetime().nullable().optional(),
    optionId: z.string().uuid().nullable().optional(),
    optionIds: z.array(z.string().uuid()).min(1).nullable().optional(),
});

export const bulkUpsertListingAttributeValuesSchema = z.object({
    values: z.array(upsertListingAttributeValueSchema).min(1).max(100),
});