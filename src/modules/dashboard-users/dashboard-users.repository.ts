import { prisma } from "../../lib/prisma";
import { Prisma, UserRole, UserStatus } from "../../generated/prisma/client";
import {
    AdminUserListFilters,
    UpdateUserRoleInput,
    UpdateUserStatusInput,
} from "./dashboard-users.types";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

export const listUsers = async (filters: AdminUserListFilters = {}) => {
    const page = filters.page ?? DEFAULT_PAGE;
    const limit = filters.limit ?? DEFAULT_LIMIT;
    const skip = (page - 1) * limit;

    const where: Prisma.UserWhereInput = {};

    if (filters.search) {
        where.OR = [
            {
                fullName: {
                    contains: filters.search,
                    mode: "insensitive",
                },
            },
            {
                phone: {
                    contains: filters.search,
                    mode: "insensitive",
                },
            },
            {
                email: {
                    contains: filters.search,
                    mode: "insensitive",
                },
            },
        ];
    }

    if (filters.status) {
        where.status = filters.status;
    }

    if (filters.role) {
        where.role = filters.role;
    }

    if (filters.cityId) {
        where.cityId = filters.cityId;
    }

    const sortBy = filters.sortBy ?? "createdAt";
    const sortOrder = filters.sortOrder ?? "desc";

    const orderBy: Prisma.UserOrderByWithRelationInput =
        sortBy === "fullName"
            ? { fullName: sortOrder }
            : sortBy === "lastLoginAt"
                ? { lastLoginAt: sortOrder }
                : sortBy === "status"
                    ? { status: sortOrder }
                    : { createdAt: sortOrder };

    const [items, total] = await Promise.all([
        prisma.user.findMany({
            where,
            skip,
            take: limit,
            orderBy,
            include: {
                city: true,
            },
        }),
        prisma.user.count({
            where,
        }),
    ]);

    return {
        items,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
};

export const getUsersSummary = async () => {
    const [totalUsers, activeUsers, pendingUsers, suspendedUsers] =
        await Promise.all([
            prisma.user.count(),
            prisma.user.count({
                where: {
                    status: UserStatus.ACTIVE,
                },
            }),
            prisma.user.count({
                where: {
                    status: UserStatus.PENDING,
                },
            }),
            prisma.user.count({
                where: {
                    status: UserStatus.SUSPENDED,
                },
            }),
        ]);

    return {
        totalUsers,
        activeUsers,
        pendingUsers,
        suspendedUsers,
    };
};

export const findUserById = async (id: string) => {
    return prisma.user.findUnique({
        where: { id },
        include: {
            city: true,
        },
    });
};

export const updateUserStatus = async (
    id: string,
    payload: UpdateUserStatusInput
) => {
    return prisma.user.update({
        where: { id },
        data: {
            status: payload.status,
        },
        include: {
            city: true,
        },
    });
};

export const updateUserRole = async (
    id: string,
    payload: UpdateUserRoleInput
) => {
    return prisma.user.update({
        where: { id },
        data: {
            role: payload.role,
        },
        include: {
            city: true,
        },
    });
};