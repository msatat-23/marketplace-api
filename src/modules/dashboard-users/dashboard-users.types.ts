import { UserRole, UserStatus } from "../../generated/prisma/client";

export type AdminUserListFilters = {
    search?: string;
    status?: UserStatus;
    role?: UserRole;
    cityId?: string;
    page?: number;
    limit?: number;
    sortBy?: "createdAt" | "fullName" | "lastLoginAt" | "status";
    sortOrder?: "asc" | "desc";
};

export type UpdateUserStatusInput = {
    status: UserStatus;
};

export type UpdateUserRoleInput = {
    role: UserRole;
};