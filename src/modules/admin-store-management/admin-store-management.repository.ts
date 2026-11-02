import { prisma } from "../../lib/prisma";
import { Prisma, StoreStatus } from "../../generated/prisma/client";
import {
    AdminStoreListFilters,
    UpdateStoreStatusInput,
    UpdateStoreVerificationInput,
} from "./admin-store-management.types";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

export const listStores = async (filters: AdminStoreListFilters = {}) => {
    const page = filters.page ?? DEFAULT_PAGE;
    const limit = filters.limit ?? DEFAULT_LIMIT;
    const skip = (page - 1) * limit;

    const where: Prisma.StoreWhereInput = {};

    if (filters.search) {
        where.OR = [
            {
                name: {
                    contains: filters.search,
                    mode: "insensitive",
                },
            },
            {
                storeType: {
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
            {
                phone: {
                    contains: filters.search,
                    mode: "insensitive",
                },
            },
            {
                user: {
                    fullName: {
                        contains: filters.search,
                        mode: "insensitive",
                    },
                },
            },
            {
                user: {
                    phone: {
                        contains: filters.search,
                        mode: "insensitive",
                    },
                },
            },
            {
                user: {
                    email: {
                        contains: filters.search,
                        mode: "insensitive",
                    },
                },
            },
        ];
    }

    if (filters.status) {
        where.status = filters.status;
    }

    if (filters.cityId) {
        where.cityId = filters.cityId;
    }

    if (filters.userId) {
        where.userId = filters.userId;
    }

    if (typeof filters.isVerified === "boolean") {
        where.isVerified = filters.isVerified;
    }

    const sortBy = filters.sortBy ?? "createdAt";
    const sortOrder = filters.sortOrder ?? "desc";

    const orderBy: Prisma.StoreOrderByWithRelationInput =
        sortBy === "name"
            ? { name: sortOrder }
            : sortBy === "status"
                ? { status: sortOrder }
                : { createdAt: sortOrder };

    const [items, total] = await Promise.all([
        prisma.store.findMany({
            where,
            skip,
            take: limit,
            orderBy,
            include: {
                city: true,
                user: {
                    select: {
                        id: true,
                        fullName: true,
                        phone: true,
                        email: true,
                    },
                },
            },
        }),
        prisma.store.count({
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

export const getStoresSummary = async () => {
    const [
        totalStores,
        activeStores,
        pendingStores,
        suspendedStores,
        verifiedStores,
    ] = await Promise.all([
        prisma.store.count(),
        prisma.store.count({
            where: {
                status: StoreStatus.ACTIVE,
            },
        }),
        prisma.store.count({
            where: {
                status: StoreStatus.PENDING,
            },
        }),
        prisma.store.count({
            where: {
                status: {
                    in: [StoreStatus.SUSPENDED, StoreStatus.SUSPENDED_BY_ADMIN],
                },
            },
        }),
        prisma.store.count({
            where: {
                isVerified: true,
            },
        }),
    ]);

    return {
        totalStores,
        activeStores,
        pendingStores,
        suspendedStores,
        verifiedStores,
    };
};

export const findStoreById = async (id: string) => {
    return prisma.store.findUnique({
        where: { id },
        include: {
            city: true,
            user: {
                select: {
                    id: true,
                    fullName: true,
                    phone: true,
                    email: true,
                },
            },
            _count: {
                select: {
                    listings: true,
                    follows: true,
                    storeCategories: true,
                },
            },
        },
    });
};

export const updateStoreStatus = async (
    id: string,
    payload: UpdateStoreStatusInput
) => {
    return prisma.store.update({
        where: { id },
        data: {
            status: payload.status,
        },
        include: {
            city: true,
            user: {
                select: {
                    id: true,
                    fullName: true,
                    phone: true,
                    email: true,
                },
            },
            _count: {
                select: {
                    listings: true,
                    follows: true,
                    storeCategories: true,
                },
            },
        },
    });
};

export const updateStoreVerification = async (
    id: string,
    payload: UpdateStoreVerificationInput
) => {
    return prisma.store.update({
        where: { id },
        data: {
            isVerified: payload.isVerified,
        },
        include: {
            city: true,
            user: {
                select: {
                    id: true,
                    fullName: true,
                    phone: true,
                    email: true,
                },
            },
            _count: {
                select: {
                    listings: true,
                    follows: true,
                    storeCategories: true,
                },
            },
        },
    });
};