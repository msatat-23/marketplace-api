import { z } from "zod";
import { StoreStatus } from "../../generated/prisma/client";

export const adminStoreIdParamSchema = z.object({
    id: z.uuid(),
});

export const listAdminStoresQuerySchema = z.object({
    search: z.string().trim().optional(),
    status: z.enum(StoreStatus).optional(),
    cityId: z.uuid().optional(),
    userId: z.uuid().optional(),
    isVerified: z
        .enum(["true", "false"])
        .transform((value) => value === "true")
        .optional(),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    sortBy: z.enum(["createdAt", "name", "status"]).optional(),
    sortOrder: z.enum(["asc", "desc"]).optional(),
});

export const updateStoreStatusSchema = z.object({
    status: z.enum(StoreStatus),
});

export const updateStoreVerificationSchema = z.object({
    isVerified: z.boolean(),
});