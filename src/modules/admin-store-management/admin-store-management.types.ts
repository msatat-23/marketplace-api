import { StoreStatus } from "../../generated/prisma/client";

export type AdminStoreListFilters = {
    search?: string;
    status?: StoreStatus;
    cityId?: string;
    userId?: string;
    isVerified?: boolean;
    page?: number;
    limit?: number;
    sortBy?: "createdAt" | "name" | "status";
    sortOrder?: "asc" | "desc";
};

export type UpdateStoreStatusInput = {
    status: StoreStatus;
};

export type UpdateStoreVerificationInput = {
    isVerified: boolean;
};