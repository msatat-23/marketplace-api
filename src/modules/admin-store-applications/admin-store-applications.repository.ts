import { prisma } from "../../lib/prisma";
import { Prisma, StoreApplicationStatus, StoreStatus } from "../../generated/prisma/client";
import { AdminStoreApplicationListFilters } from "./admin-store-applications.types";

export const findStoreApplicationById = async (id: string) => {
    return prisma.storeApplication.findUnique({
        where: { id },
        include: {
            user: {
                select: {
                    id: true,
                    fullName: true,
                    phone: true,
                    email: true,
                },
            },
            city: true,
        },
    });
};

export const listStoreApplications = async (
    filters: AdminStoreApplicationListFilters = {}
) => {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: Prisma.StoreApplicationWhereInput = {};

    if (filters.status) {
        where.status = filters.status;
    }

    if (filters.userId) {
        where.userId = filters.userId;
    }

    if (filters.cityId) {
        where.cityId = filters.cityId;
    }

    if (filters.search) {
        where.OR = [
            {
                name: {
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

    const sortBy = filters.sortBy ?? "createdAt";
    const sortOrder = filters.sortOrder ?? "desc";

    const orderBy: Prisma.StoreApplicationOrderByWithRelationInput =
        sortBy === "submittedAt"
            ? { submittedAt: sortOrder }
            : sortBy === "reviewedAt"
                ? { reviewedAt: sortOrder }
                : sortBy === "status"
                    ? { status: sortOrder }
                    : { createdAt: sortOrder };

    const [items, total] = await Promise.all([
        prisma.storeApplication.findMany({
            where,
            skip,
            take: limit,
            orderBy,
            include: {
                user: {
                    select: {
                        id: true,
                        fullName: true,
                        phone: true,
                        email: true,
                    },
                },
                city: true,
            },
        }),
        prisma.storeApplication.count({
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

export const getStoreApplicationsSummary = async () => {
    const [
        totalApplications,
        pendingApplications,
        approvedApplications,
        needsChangesApplications,
        rejectedApplications,
    ] = await Promise.all([
        prisma.storeApplication.count(),
        prisma.storeApplication.count({
            where: {
                status: StoreApplicationStatus.PENDING,
            },
        }),
        prisma.storeApplication.count({
            where: {
                status: StoreApplicationStatus.APPROVED,
            },
        }),
        prisma.storeApplication.count({
            where: {
                status: StoreApplicationStatus.NEEDS_CHANGES,
            },
        }),
        prisma.storeApplication.count({
            where: {
                status: StoreApplicationStatus.REJECTED,
            },
        }),
    ]);

    return {
        totalApplications,
        pendingApplications,
        approvedApplications,
        needsChangesApplications,
        rejectedApplications,
    };
};

export const approveStoreApplication = async (
    applicationId: string,
    adminId: string
) => {
    return prisma.$transaction(async (tx) => {
        const application = await tx.storeApplication.findUnique({
            where: { id: applicationId },
        });

        if (!application) {
            return null;
        }

        const store = await tx.store.create({
            data: {
                userId: application.userId,
                cityId: application.cityId,
                name: application.name,
                storeType: application.storeType,
                description: application.description,
                cardImageUrl: application.cardImageUrl,
                email: application.email,
                status: StoreStatus.ACTIVE,
                isVerified: false,
            },
        });

        const updatedApplication = await tx.storeApplication.update({
            where: { id: applicationId },
            data: {
                status: StoreApplicationStatus.APPROVED,
                reviewedByAdminId: adminId,
                reviewedAt: new Date(),
                approvedAt: new Date(),
            },
        });

        return {
            store,
            application: updatedApplication,
        };
    });
};

export const rejectStoreApplication = async (
    applicationId: string,
    adminId: string,
    rejectionReason: string,
    adminNotes?: string
) => {
    return prisma.storeApplication.update({
        where: { id: applicationId },
        data: {
            status: StoreApplicationStatus.REJECTED,
            reviewedByAdminId: adminId,
            reviewedAt: new Date(),
            rejectionReason,
            adminNotes,
        },
    });
};

export const requestStoreApplicationChanges = async (
    applicationId: string,
    adminId: string,
    adminNotes: string
) => {
    return prisma.storeApplication.update({
        where: { id: applicationId },
        data: {
            status: StoreApplicationStatus.NEEDS_CHANGES,
            reviewedByAdminId: adminId,
            reviewedAt: new Date(),
            adminNotes,
        },
    });
};