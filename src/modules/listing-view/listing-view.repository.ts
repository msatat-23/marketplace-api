import { prisma } from "../../lib/prisma";
import { CreateListingViewInput } from "./listing-view.types";

export const findListingById = async (listingId: string) => {
    return prisma.listing.findUnique({
        where: { id: listingId },
    });
};

export const findRecentViewByListingAndUser = async (
    listingId: string,
    userId: string,
    since: Date
) => {
    return prisma.listingView.findFirst({
        where: {
            listingId,
            userId,
            createdAt: {
                gte: since,
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });
};

export const findRecentViewByListingAndIp = async (
    listingId: string,
    ipAddress: string,
    since: Date
) => {
    return prisma.listingView.findFirst({
        where: {
            listingId,
            ipAddress,
            createdAt: {
                gte: since,
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });
};

export const createListingView = async (payload: CreateListingViewInput) => {
    return prisma.listingView.create({
        data: {
            listingId: payload.listingId,
            userId: payload.userId ?? null,
            ipAddress: payload.ipAddress,
        },
    });
};

export const countListingViews = async (listingId: string) => {
    return prisma.listingView.count({
        where: { listingId },
    });
};

export const listListingViews = async (listingId: string) => {
    return prisma.listingView.findMany({
        where: { listingId },
        orderBy: {
            createdAt: "desc",
        },
        include: {
            user: {
                select: {
                    id: true,
                    fullName: true,
                    phone: true,
                },
            },
        },
    });
};

export const countUniqueViewersByUser = async (listingId: string) => {
    const rows = await prisma.listingView.findMany({
        where: {
            listingId,
            userId: {
                not: null,
            },
        },
        distinct: ["userId"],
        select: {
            userId: true,
        },
    });

    return rows.length;
};

export const countUniqueViewersByIp = async (listingId: string) => {
    const rows = await prisma.listingView.findMany({
        where: {
            listingId,
        },
        distinct: ["ipAddress"],
        select: {
            ipAddress: true,
        },
    });

    return rows.length;
};