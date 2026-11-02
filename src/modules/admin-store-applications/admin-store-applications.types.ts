import { StoreApplicationStatus } from "../../generated/prisma/client";

export type AdminStoreApplicationListFilters = {
    search?: string;
    status?: StoreApplicationStatus;
    userId?: string;
    cityId?: string;
    page?: number;
    limit?: number;
    sortBy?: "createdAt" | "submittedAt" | "reviewedAt" | "status";
    sortOrder?: "asc" | "desc";
};

export type RejectStoreApplicationInput = {
    rejectionReason: string;
    adminNotes?: string;
};

export type RequestStoreApplicationChangesInput = {
    adminNotes: string;
};