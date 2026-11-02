import { z } from "zod";
import { ListingStatus, SellerType } from "../../generated/prisma/client";

export const adminListingIdParamSchema = z.object({
    id: z.string().uuid(),
});

export const listAdminListingsQuerySchema = z.object({
    search: z.string().trim().optional(),
    status: z.nativeEnum(ListingStatus).optional(),
    sellerType: z.nativeEnum(SellerType).optional(),
    userId: z.string().uuid().optional(),
    storeId: z.string().uuid().optional(),
    categoryId: z.string().uuid().optional(),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    sortBy: z.enum(["createdAt", "title", "price", "status"]).optional(),
    sortOrder: z.enum(["asc", "desc"]).optional(),
});

export const summaryListingsAdminQuerySchema = z.object({
    userId: z.uuid().optional(),
    storeId: z.uuid().optional(),
});

export const approveListingSchema = z.object({
    adminNotes: z.string().trim().max(1000).optional(),
});

export const rejectListingSchema = z.object({
    rejectionReason: z.string().trim().min(3).max(1000),
    adminNotes: z.string().trim().max(1000).optional(),
});