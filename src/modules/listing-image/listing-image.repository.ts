import { prisma } from "../../lib/prisma";
import {
    CreateListingImageInput,
    UpdateListingImageInput,
} from "./listing-image.types";

export const findListingByIdAndUserId = async (listingId: string, userId: string) => {
    return prisma.listing.findFirst({
        where: {
            id: listingId,
            userId,
        },
        include: {
            listingImages: {
                orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
            },
        },
    });
};

export const findListingImageById = async (id: string) => {
    return prisma.listingImage.findUnique({
        where: { id },
        include: {
            listing: true,
        },
    });
};

export const listListingImages = async (listingId: string) => {
    return prisma.listingImage.findMany({
        where: { listingId },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
};

export const countListingImages = async (listingId: string) => {
    return prisma.listingImage.count({
        where: { listingId },
    });
};

export const createListingImage = async (
    listingId: string,
    payload: CreateListingImageInput
) => {
    return prisma.listingImage.create({
        data: {
            listingId,
            imageUrl: payload.imageUrl,
            sortOrder: payload.sortOrder ?? 0,
            isCover: payload.isCover ?? false,
        },
    });
};

export const createManyListingImages = async (
    listingId: string,
    images: CreateListingImageInput[]
) => {
    return prisma.$transaction(async (tx) => {
        await tx.listingImage.createMany({
            data: images.map((image, index) => ({
                listingId,
                imageUrl: image.imageUrl,
                sortOrder: image.sortOrder ?? index,
                isCover: image.isCover ?? false,
            })),
        });

        return tx.listingImage.findMany({
            where: { listingId },
            orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        });
    });
};

export const updateListingImage = async (
    id: string,
    payload: UpdateListingImageInput
) => {
    return prisma.listingImage.update({
        where: { id },
        data: {
            imageUrl: payload.imageUrl,
            sortOrder: payload.sortOrder,
            isCover: payload.isCover,
        },
    });
};

export const deleteListingImage = async (id: string) => {
    return prisma.listingImage.delete({
        where: { id },
    });
};

export const unsetCoverForListing = async (listingId: string) => {
    return prisma.listingImage.updateMany({
        where: { listingId, isCover: true },
        data: { isCover: false },
    });
};

export const setImageAsCover = async (id: string) => {
    return prisma.listingImage.update({
        where: { id },
        data: { isCover: true },
    });
};

export const reorderListingImages = async (
    listingId: string,
    images: { id: string; sortOrder: number }[]
) => {
    return prisma.$transaction(async (tx) => {
        for (const image of images) {
            await tx.listingImage.update({
                where: { id: image.id },
                data: { sortOrder: image.sortOrder },
            });
        }

        return tx.listingImage.findMany({
            where: { listingId },
            orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        });
    });
};