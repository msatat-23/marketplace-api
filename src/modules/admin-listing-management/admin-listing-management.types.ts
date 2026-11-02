import { ListingStatus, SellerType } from "../../generated/prisma/client";

export type AdminListingListFilters = {
    search?: string;
    status?: ListingStatus;
    sellerType?: SellerType;
    userId?: string;
    storeId?: string;
    categoryId?: string;
    page?: number;
    limit?: number;
    sortBy?: "createdAt" | "title" | "price" | "status";
    sortOrder?: "asc" | "desc";
};

export type ApproveListingInput = {
    adminNotes?: string;
};

export type RejectListingInput = {
    rejectionReason: string;
    adminNotes?: string;
};

export type SummaryParams = {
    userId?: string | undefined | null;
    storeId?: string | undefined | null;
};