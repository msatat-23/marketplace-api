import { z } from 'zod';

export const listStoresQuerySchema = z.object({
    cityId: z.string().uuid().nullable().optional(),
    limit: z.coerce.number().int().min(1).max(50).default(10),
    cursor: z.string().min(1).nullable().optional(),
});

export const storeIdParamSchema = z.object({
    storeId: z.string().uuid(),
});

export type ListStoresQueryInput = z.infer<typeof listStoresQuerySchema>;
export type StoreIdParamInput = z.infer<typeof storeIdParamSchema>;