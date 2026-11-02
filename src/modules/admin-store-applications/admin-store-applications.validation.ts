import { z } from "zod";

export const storeApplicationIdParamSchema = z.object({
    id: z.string().uuid(),
});

export const rejectStoreApplicationSchema = z.object({
    rejectionReason: z.string().trim().min(3).max(1000),
    adminNotes: z.string().trim().max(1000).optional(),
});

export const requestStoreApplicationChangesSchema = z.object({
    adminNotes: z.string().trim().min(3).max(1000),
});