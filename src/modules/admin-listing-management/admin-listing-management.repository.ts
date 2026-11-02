import { prisma } from "../../lib/prisma";
import { Prisma, ListingStatus } from "../../generated/prisma/client";
import {
    AdminListingListFilters,
    ApproveListingInput,
    RejectListingInput,
} from "./admin-listing-management.types";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

export const listListings = async (
    filters: AdminListingListFilters = {}
) => {
    const page = filters.page ?? DEFAULT_PAGE;
    const limit = filters.limit ?? DEFAULT_LIMIT;
    const skip = (page - 1) * limit;

    const where: Prisma.ListingWhereInput = {};

    if (filters.search) {
        where.OR = [
            {
                title: {
                    contains: filters.search,
                    mode: "insensitive",
                },
            },
            {
                description: {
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
                store: {
                    name: {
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

    if (filters.sellerType) {
        where.sellerType = filters.sellerType;
    }

    if (filters.userId) {
        where.userId = filters.userId;
    }

    if (filters.storeId) {
        where.storeId = filters.storeId;
    }

    if (filters.categoryId) {
        where.categoryId = filters.categoryId;
    }

    const sortBy = filters.sortBy ?? "createdAt";
    const sortOrder = filters.sortOrder ?? "desc";

    const orderBy: Prisma.ListingOrderByWithRelationInput =
        sortBy === "title"
            ? { title: sortOrder }
            : sortBy === "price"
                ? { price: sortOrder }
                : sortBy === "status"
                    ? { status: sortOrder }
                    : { createdAt: sortOrder };

    const [items, total] = await Promise.all([
        prisma.listing.findMany({
            where,
            skip,
            take: limit,
            orderBy,
            include: {
                category: true,
                user: {
                    select: {
                        id: true,
                        fullName: true,
                        phone: true,
                        email: true,
                    },
                },
                store: {
                    select: {
                        id: true,
                        name: true,
                        status: true,
                    },
                },
                listingImages: {
                    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
                },
            },
        }),
        prisma.listing.count({ where }),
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

export const getListingsSummary = async ({ userId = "", storeId = "" }) => {

    const where = {
        ...(userId && { userId }),
        ...(storeId && { storeId })
    };

    const [
        totalListings,
        pendingListings,
        publishedListings,
        rejectedListings,
        soldOutListings,
        userListings,
        storeListings,
    ] = await Promise.all([
        prisma.listing.count({ where: where }),
        prisma.listing.count({
            where: { ...where, status: ListingStatus.PENDING },
        }),
        prisma.listing.count({
            where: { ...where, status: ListingStatus.PUBLISHED },
        }),
        prisma.listing.count({
            where: { ...where, status: ListingStatus.REJECTED },
        }),
        prisma.listing.count({
            where: { ...where, status: ListingStatus.SOLDOUT },
        }),
        prisma.listing.count({
            where: { ...where, sellerType: "USER" },
        }),
        prisma.listing.count({
            where: { ...where, sellerType: "STORE" },
        }),
    ]);

    return {
        totalListings,
        pendingListings,
        publishedListings,
        rejectedListings,
        soldOutListings,
        userListings,
        storeListings,
    };
};

export const findCarModelsByIds = async (ids: string[]) => {
    return prisma.carModel.findMany({
        where: {
            id: {
                in: ids,
            },
        },
        select: {
            id: true,
            name: true,
            categoryId: true,
        },
    });
};

export const findListingById = async (id: string) => {
    return prisma.listing.findUnique({
        where: { id },
        include: {
            category: true,
            user: {
                select: {
                    id: true,
                    fullName: true,
                    phone: true,
                    email: true,
                },
            },
            store: true,
            storeCategory: true,
            listingImages: {
                orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
            },
            listingAttributeValues: {
                include: {
                    categoryAttribute: true,
                    categoryAttributeOption: true,
                    listingAttributeValueOptions: {
                        include: {
                            option: true,
                        },
                    },
                },
            },
        },
    });
};

export const approveListing = async (
    id: string,
    adminId: string,
    payload: ApproveListingInput
) => {
    return prisma.listing.update({
        where: { id },
        data: {
            status: ListingStatus.PUBLISHED,
            reviewedByAdminId: adminId,
            reviewedAt: new Date(),
            approvedAt: new Date(),
            publishedAt: new Date(),
            adminNotes: payload.adminNotes,
            rejectionReason: null,
        },
        include: {
            category: true,
            user: {
                select: {
                    id: true,
                    fullName: true,
                    phone: true,
                    email: true,
                },
            },
            store: true,
            storeCategory: true,
            listingImages: {
                orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
            },
            listingAttributeValues: {
                include: {
                    categoryAttribute: true,
                    categoryAttributeOption: true,
                    listingAttributeValueOptions: {
                        include: {
                            option: true
                        }
                    }
                },
            },
        },
    });
};

export const rejectListing = async (
    id: string,
    adminId: string,
    payload: RejectListingInput
) => {
    return prisma.listing.update({
        where: { id },
        data: {
            status: ListingStatus.REJECTED,
            reviewedByAdminId: adminId,
            reviewedAt: new Date(),
            rejectionReason: payload.rejectionReason,
            adminNotes: payload.adminNotes,
        },
        include: {
            category: true,
            user: {
                select: {
                    id: true,
                    fullName: true,
                    phone: true,
                    email: true,
                },
            },
            store: true,
            storeCategory: true,
            listingImages: {
                orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
            },
            listingAttributeValues: {
                include: {
                    categoryAttribute: true,
                    categoryAttributeOption: true,
                    listingAttributeValueOptions: {
                        include: {
                            option: true,
                        },
                    }
                },
            },
        },
    });
};