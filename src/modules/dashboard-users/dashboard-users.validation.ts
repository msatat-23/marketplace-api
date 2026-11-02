import { z } from "zod";
import { UserRole, UserStatus } from "../../generated/prisma/client";

export const adminUserIdParamSchema = z.object({
    id: z.uuid(),
});

export const listAdminUsersQuerySchema = z.object({
    search: z.string().trim().optional(),
    status: z.enum(UserStatus).optional(),
    role: z.enum(UserRole).optional(),
    cityId: z.uuid().optional(),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    sortBy: z
        .enum(["createdAt", "fullName", "lastLoginAt", "status"])
        .optional(),
    sortOrder: z.enum(["asc", "desc"]).optional(),
});

export const updateUserStatusSchema = z.object({
    status: z.enum(UserStatus),
});

export const updateUserRoleSchema = z.object({
    role: z.enum(UserRole),
});