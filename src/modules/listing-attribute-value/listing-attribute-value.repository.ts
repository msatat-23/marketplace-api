import { prisma } from "../../lib/prisma";
import { UpsertListingAttributeValueInput } from "./listing-attribute-value.types";

export const findListingById = async (listingId: string) => {
    return prisma.listing.findUnique({
        where: { id: listingId },
        include: {
            category: true,
            storeCategory: true,
            store: true,
            user: true,
            listingAttributeValues: {
                include: {
                    categoryAttribute: true,
                    categoryAttributeOption: true,
                },
                orderBy: [{ createdAt: "asc" }],
            },
        },
    });
};

export const findListingByIdAndOwner = async (listingId: string, userId: string) => {
    return prisma.listing.findFirst({
        where: {
            id: listingId,
            userId,
        },
        include: {
            category: true,
            storeCategory: true,
            store: true,
            user: true,
            listingAttributeValues: {
                include: {
                    categoryAttribute: true,
                    categoryAttributeOption: true,
                },
            },
        },
    });
};

export const findCategoryAttributeById = async (id: string) => {
    return prisma.categoryAttribute.findUnique({
        where: { id },
        include: {
            category: true,
            storeCategory: true,
            dependsOnAttr: true,
            categoryAttributeOptions: true,
        },
    });
};

export const findCategoryAttributeOptionById = async (id: string) => {
    return prisma.categoryAttributeOption.findUnique({
        where: { id },
        include: {
            attribute: true,
        },
    });
};

export const findCategoryAttributeOptionsByIds = async (ids: string[]) => {
    return prisma.categoryAttributeOption.findMany({
        where: {
            id: { in: ids },
        },
        include: {
            attribute: true,
        },
    });
};

export const findListingAttributeValueByListingAndAttribute = async (
    listingId: string,
    categoryAttributeId: string
) => {
    return prisma.listingAttributeValue.findFirst({
        where: {
            listingId,
            categoryAttributeId,
        },
        include: {
            categoryAttribute: true,
            categoryAttributeOption: true,
        },
    });
};

export const listValuesByListingId = async (listingId: string) => {
    return prisma.listingAttributeValue.findMany({
        where: { listingId },
        orderBy: [{ createdAt: "asc" }],
        include: {
            categoryAttribute: true,
            categoryAttributeOption: true,
        },
    });
};

export const upsertListingAttributeValue = async (
    listingId: string,
    payload: UpsertListingAttributeValueInput
) => {
    return prisma.$transaction(async (tx) => {
        const existing = await tx.listingAttributeValue.findFirst({
            where: {
                listingId,
                categoryAttributeId: payload.categoryAttributeId,
            },
        });

        const baseData = {
            listingId,
            categoryAttributeId: payload.categoryAttributeId,
            referenceId: payload.referenceId ?? null,
            valueText: payload.valueText ?? null,
            valueInt: payload.valueInt ?? null,
            valueDecimal: payload.valueDecimal ?? null,
            valueBoolean: payload.valueBoolean ?? null,
            valueDate: payload.valueDate ? new Date(payload.valueDate) : null,
            optionId: payload.optionId ?? null,
        };

        let savedValue;

        if (existing) {
            savedValue = await tx.listingAttributeValue.update({
                where: { id: existing.id },
                data: baseData,
            });

            await tx.listingAttributeValueOption.deleteMany({
                where: {
                    listingAttributeValueId: existing.id,
                },
            });
        } else {
            savedValue = await tx.listingAttributeValue.create({
                data: baseData,
            });
        }

        if (payload.optionIds && payload.optionIds.length > 0) {
            await tx.listingAttributeValueOption.createMany({
                data: payload.optionIds.map((optionId) => ({
                    listingAttributeValueId: savedValue.id,
                    optionId,
                })),
            });
        }

        return tx.listingAttributeValue.findUnique({
            where: { id: savedValue.id },
            include: {
                categoryAttribute: true,
                categoryAttributeOption: true,
            },
        });
    });
};

export const deleteListingAttributeValue = async (id: string) => {
    return prisma.listingAttributeValue.delete({
        where: { id },
    });
};

export const findListingAttributeValueById = async (id: string) => {
    return prisma.listingAttributeValue.findUnique({
        where: { id },
        include: {
            listing: true,
            categoryAttribute: true,
            categoryAttributeOption: true,
        },
    });
};

export const findGovernorateById = async (id: string) => {
    return prisma.governorate.findUnique({ where: { id } });
};

export const findCityById = async (id: string) => {
    return prisma.city.findUnique({ where: { id } });
};

export const findRegionById = async (id: string) => {
    return prisma.region.findUnique({ where: { id } });
};

export const findCategoryById = async (id: string) => {
    return prisma.category.findUnique({ where: { id } });
};

export const findStoreCategoryById = async (id: string) => {
    return prisma.storeCategory.findUnique({ where: { id } });
};

export const findCarModelById = async (id: string) => {
    return prisma.carModel.findUnique({
        where: { id },
    });
};