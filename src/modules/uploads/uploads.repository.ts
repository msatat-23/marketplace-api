import { prisma } from "../../lib/prisma";

export const findUserById = async (userId: string) => {
    return prisma.user.findUnique({
        where: { id: userId },
    });
};

export const updateUserAvatar = async (userId: string, avatarUrl: string) => {
    return prisma.user.update({
        where: { id: userId },
        data: { avatarUrl },
    });
};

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

export const updateListingVideo = async (listingId: string, video: string) => {
    return prisma.listing.update({
        where: { id: listingId },
        data: { video },
    });
};

export const createListingImage = async (
    listingId: string,
    input: {
        imageUrl: string;
        sortOrder?: number;
        isCover?: boolean;
    }
) => {
    return prisma.listingImage.create({
        data: {
            listingId,
            imageUrl: input.imageUrl,
            sortOrder: input.sortOrder ?? 0,
            isCover: input.isCover ?? false,
        },
    });
};

export const countListingImages = async (listingId: string) => {
    return prisma.listingImage.count({
        where: { listingId },
    });
};

export const findStoreApplicationByIdAndUserId = async (
    storeApplicationId: string,
    userId: string
) => {
    return prisma.storeApplication.findFirst({
        where: {
            id: storeApplicationId,
            userId,
        },
    });
};

export const updateStoreApplicationCard = async (
    storeApplicationId: string,
    cardImageUrl: string
) => {
    return prisma.storeApplication.update({
        where: { id: storeApplicationId },
        data: { cardImageUrl },
    });
};

export const findStoreByIdAndUserId = async (storeId: string, userId: string) => {
    return prisma.store.findFirst({
        where: {
            id: storeId,
            userId,
        },
    });
};

export const updateStoreCard = async (storeId: string, cardImageUrl: string) => {
    return prisma.store.update({
        where: { id: storeId },
        data: { cardImageUrl },
    });
};

export const findCategoryById = async (categoryId: string) => {
    return prisma.category.findUnique({
        where: { id: categoryId },
    });
};

export const updateCategoryIcon = async (categoryId: string, iconUrl: string) => {
    return prisma.category.update({
        where: { id: categoryId },
        data: { iconUrl },
    });
};

export const findStoreCategoryById = async (storeCategoryId: string) => {
    return prisma.storeCategory.findUnique({
        where: { id: storeCategoryId },
        include: {
            store: true,
        },
    });
};

export const updateStoreCategoryIcon = async (
    storeCategoryId: string,
    iconUrl: string
) => {
    return prisma.storeCategory.update({
        where: { id: storeCategoryId },
        data: { iconUrl },
    });
};


export const deleteCategoryIcon = (categoryId: string) => {
    return prisma.category.update({
        where: {
            id: categoryId,
        },
        data: {
            iconUrl: null,
        },
    });
};
