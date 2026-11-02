import { prisma } from "../../lib/prisma";
import {
    CreateListingInput,
    UpdateListingInput,
    GetPublishedListingsByCategoryQuery
} from "./listing.types";
import { Prisma, ListingStatus } from "../../generated/prisma/client";


type PublishedListingsByCategoryRepositoryOptions = {
    enableDynamicFilters: boolean;
    requestedCategoryId: string;
};

type SearchPublishedListingsRepositoryOptions = {
    categoryIds?: string[];
    enableDynamicFilters: boolean;
};

type PublishedListingsByCategoryResult = {
    items: Array<
        Awaited<ReturnType<typeof listPublishedListingsByCategoryIds>> extends infer TResult
        ? TResult extends { items: infer TItems }
        ? TItems extends Array<infer TItem>
        ? TItem
        : never
        : never
        : never
    >;
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
};

type ListingCardAttribute = {
    id: string;
    attributeId: string;
    name: string;
    value: string;
};

type ListingDetailsAttribute = {
    id: string;
    attributeId: string;
    name: string;
    value: string;
    showInCard: boolean;
};

const publicListingDetailsSelect = {
    id: true,
    categoryId: true,
    storeId: true,
    storeCategoryId: true,
    sellerType: true,
    title: true,
    description: true,
    governorate: { select: { id: true, name: true } },
    city: { select: { id: true, name: true } },
    region: { select: { id: true, name: true } },
    price: true,
    currency: true,
    condition: true,
    isFeatured: true,
    favoritesCount: true,
    publishedAt: true,
    createdAt: true,
    phone: true,
    whatsapp: true,
    video: true,
    category: {
        select: {
            id: true,
            name: true,
            iconUrl: true,
        },
    },
    store: {
        select: {
            id: true,
            name: true,
            cardImageUrl: true,
            logoUrl: true,
            isVerified: true,
        },
    },
    listingImages: {
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        select: {
            id: true,
            imageUrl: true,
            sortOrder: true,
            isCover: true,
        },
    },
    listingAttributeValues: {
        select: {
            id: true,
            valueText: true,
            valueInt: true,
            valueDecimal: true,
            valueBoolean: true,
            valueDate: true,
            referenceId: true,
            optionId: true,
            categoryAttribute: {
                select: {
                    id: true,
                    name: true,
                    dataType: true,
                    showInCard: true,
                    isActive: true,
                    unit: true,
                },
            },
            categoryAttributeOption: {
                select: {
                    id: true,
                    value: true,
                },
            },
            listingAttributeValueOptions: {
                select: {
                    option: {
                        select: {
                            id: true,
                            value: true,
                        },
                    },
                },
            },
        },
    },
} satisfies Prisma.ListingSelect;

type PublicListingDetailsData = Prisma.ListingGetPayload<{
    select: typeof publicListingDetailsSelect;
}>;

type PublicListingDetailsAttributeValue =
    PublicListingDetailsData["listingAttributeValues"][number];

const buildPublishedListingsByCategoryOrderBy = (
    sortBy: GetPublishedListingsByCategoryQuery["sortBy"]
): Prisma.ListingOrderByWithRelationInput[] => {
    switch (sortBy) {
        case "oldest":
            return [{ publishedAt: "asc" }, { createdAt: "asc" }];

        case "price_asc":
            return [{ price: "asc" }, { createdAt: "desc" }];

        case "price_desc":
            return [{ price: "desc" }, { createdAt: "desc" }];

        case "newest":
        default:
            return [{ publishedAt: "desc" }, { createdAt: "desc" }];
    }
};

const buildPublishedListingsByCategoryBaseWhere = (
    categoryIds: string[],
    query: GetPublishedListingsByCategoryQuery
): Prisma.ListingWhereInput => {
    return {
        categoryId: {
            in: categoryIds,
        },
        status: ListingStatus.PUBLISHED,
        ...(query.governorateId ? { governorateId: query.governorateId } : {}),
        ...(query.cityId ? { cityId: query.cityId } : {}),
        ...(query.regionId ? { regionId: query.regionId } : {}),
        ...(query.condition ? { condition: query.condition } : {}),
        ...(query.sellerType ? { sellerType: query.sellerType } : {}),
        ...(query.minPrice !== undefined || query.maxPrice !== undefined
            ? {
                price: {
                    ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
                    ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
                },
            }
            : {}),
    };
};

const buildSingleDynamicAttributeWhere = (
    attributeId: string,
    value:
        | string
        | string[]
        | number
        | boolean
        | { min?: number; max?: number }
): Prisma.ListingWhereInput | null => {
    if (typeof value === "string") {
        return {
            listingAttributeValues: {
                some: {
                    categoryAttributeId: attributeId,
                    OR: [
                        { optionId: value },
                        { referenceId: value },
                        { valueText: value },
                    ],
                },
            },
        };
    }

    if (Array.isArray(value)) {
        if (value.length === 0) {
            return null;
        }

        return {
            listingAttributeValues: {
                some: {
                    categoryAttributeId: attributeId,
                    OR: [
                        {
                            optionId: {
                                in: value,
                            },
                        },
                        {
                            listingAttributeValueOptions: {
                                some: {
                                    optionId: {
                                        in: value,
                                    },
                                },
                            },
                        },
                    ],
                },
            },
        };
    }

    if (typeof value === "boolean") {
        return {
            listingAttributeValues: {
                some: {
                    categoryAttributeId: attributeId,
                    valueBoolean: value,
                },
            },
        };
    }

    if (typeof value === "number") {
        return {
            listingAttributeValues: {
                some: {
                    categoryAttributeId: attributeId,
                    OR: [
                        { valueInt: value },
                        { valueDecimal: value },
                    ],
                },
            },
        };
    }

    if (value && typeof value === "object") {
        const hasMin = typeof value.min === "number";
        const hasMax = typeof value.max === "number";

        if (!hasMin && !hasMax) {
            return null;
        }

        return {
            listingAttributeValues: {
                some: {
                    categoryAttributeId: attributeId,
                    OR: [
                        {
                            valueInt: {
                                ...(hasMin ? { gte: value.min } : {}),
                                ...(hasMax ? { lte: value.max } : {}),
                            },
                        },
                        {
                            valueDecimal: {
                                ...(hasMin ? { gte: value.min } : {}),
                                ...(hasMax ? { lte: value.max } : {}),
                            },
                        },
                    ],
                },
            },
        };
    }

    return null;
};

const buildPublishedListingsByCategoryDynamicWhere = (
    filters: GetPublishedListingsByCategoryQuery["filters"]
): Prisma.ListingWhereInput[] => {
    return Object.entries(filters)
        .map(([attributeId, value]) =>
            buildSingleDynamicAttributeWhere(attributeId, value)
        )
        .filter(
            (item): item is Prisma.ListingWhereInput =>
                item !== null
        );
};

const buildListingDetailsReferenceLabelMap = async (
    listing: PublicListingDetailsData
) => {
    const referenceIds = Array.from(
        new Set(
            listing.listingAttributeValues
                .map((item) => item.referenceId)
                .filter((value): value is string => Boolean(value))
        )
    );

    const carModels = await findCarModelsByIds(referenceIds);

    return new Map(carModels.map((model) => [model.id, model.name]));
};

const formatListingDetailsAttribute = (
    item: PublicListingDetailsAttributeValue,
    referenceLabelMap: Map<string, string>
): ListingDetailsAttribute | null => {
    if (!item.categoryAttribute.isActive) {
        return null;
    }

    let value: string | null = null;

    if (item.categoryAttributeOption?.value) {
        value = item.categoryAttributeOption.value;
    } else if (item.listingAttributeValueOptions.length > 0) {
        value = item.listingAttributeValueOptions
            .map((entry) => entry.option.value)
            .join(" • ");
    } else if (item.valueText) {
        value = item.valueText;
    } else if (item.valueInt !== null) {
        value = String(item.valueInt);
    } else if (item.valueDecimal !== null) {
        value = item.valueDecimal.toString();
    } else if (item.valueBoolean !== null) {
        value = item.valueBoolean ? "نعم" : "لا";
    } else if (item.valueDate) {
        value = item.valueDate.toISOString().split("T")[0];
    } else if (item.referenceId) {
        value = referenceLabelMap.get(item.referenceId) ?? null;
    }

    if (!value) {
        return null;
    }

    return {
        id: item.id,
        attributeId: item.categoryAttribute.id,
        name: item.categoryAttribute.name,
        value: item.categoryAttribute.unit
            ? `${value} ${item.categoryAttribute.unit}`
            : value,
        showInCard: item.categoryAttribute.showInCard,
    };
};

const mapListingDetailsAttributes = (
    listing: PublicListingDetailsData,
    referenceLabelMap: Map<string, string>
): ListingDetailsAttribute[] => {
    return listing.listingAttributeValues
        .map((item) => formatListingDetailsAttribute(item, referenceLabelMap))
        .filter((item): item is ListingDetailsAttribute => item !== null);
};

export const findPublicListingDetailsById = async (id: string) => {
    const listing = await prisma.listing.findFirst({
        where: {
            id,
            status: ListingStatus.PUBLISHED,
        },
        select: publicListingDetailsSelect,
    });

    if (!listing) {
        return null;
    }

    const referenceLabelMap = await buildListingDetailsReferenceLabelMap(listing);

    return {
        ...listing,
        attributes: mapListingDetailsAttributes(listing, referenceLabelMap),
        cardAttributes: mapPublicListingCardAttributes(listing, referenceLabelMap),
    };
};

const publicListingCardSelect = {
    id: true,
    categoryId: true,
    storeId: true,
    storeCategoryId: true,
    sellerType: true,
    title: true,
    description: true,
    governorate: { select: { name: true } },
    city: { select: { name: true } },
    region: { select: { name: true } },
    price: true,
    currency: true,
    condition: true,
    isFeatured: true,
    favoritesCount: true,
    publishedAt: true,
    createdAt: true,
    category: {
        select: {
            id: true,
            name: true,
            iconUrl: true,
        },
    },
    store: {
        select: {
            id: true,
            name: true,
            cardImageUrl: true,
            logoUrl: true,
            isVerified: true,
        },
    },
    listingImages: {
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        select: {
            id: true,
            imageUrl: true,
            sortOrder: true,
            isCover: true,
        },
    },
    listingAttributeValues: {
        select: {
            id: true,
            valueText: true,
            valueInt: true,
            valueDecimal: true,
            valueBoolean: true,
            valueDate: true,
            referenceId: true,
            optionId: true,
            categoryAttribute: {
                select: {
                    id: true,
                    name: true,
                    dataType: true,
                    showInCard: true,
                    isActive: true,
                    unit: true,
                },
            },
            categoryAttributeOption: {
                select: {
                    id: true,
                    value: true,
                },
            },
            listingAttributeValueOptions: {
                select: {
                    option: {
                        select: {
                            id: true,
                            value: true,
                        },
                    },
                },
            },
        },
    },
} satisfies Prisma.ListingSelect;

type PublicListingWithCardData = Prisma.ListingGetPayload<{
    select: typeof publicListingCardSelect;
}>;

type PublicListingAttributeValueForCard =
    PublicListingWithCardData["listingAttributeValues"][number];

const findCarModelsByIds = async (ids: string[]) => {
    if (!ids.length) {
        return [];
    }

    return prisma.carModel.findMany({
        where: {
            id: {
                in: ids,
            },
        },
        select: {
            id: true,
            name: true,
        },
    });
};

const buildListingReferenceLabelMap = async (
    listings: PublicListingWithCardData[]
) => {
    const referenceIds = Array.from(
        new Set(
            listings.flatMap((listing) =>
                listing.listingAttributeValues
                    .map((item) => item.referenceId)
                    .filter((value): value is string => Boolean(value))
            )
        )
    );

    const carModels = await findCarModelsByIds(referenceIds);

    return new Map(carModels.map((model) => [model.id, model.name]));
};

const formatPublicListingAttributeValueForCard = (
    item: PublicListingAttributeValueForCard,
    referenceLabelMap: Map<string, string>
): ListingCardAttribute | null => {
    if (!item.categoryAttribute.showInCard || !item.categoryAttribute.isActive) {
        return null;
    }

    let value: string | null = null;

    if (item.categoryAttributeOption?.value) {
        value = item.categoryAttributeOption.value;
    } else if (item.listingAttributeValueOptions.length > 0) {
        value = item.listingAttributeValueOptions
            .map((entry) => entry.option.value)
            .join(" • ");
    } else if (item.valueText) {
        value = item.valueText;
    } else if (item.valueInt !== null) {
        value = String(item.valueInt);
    } else if (item.valueDecimal !== null) {
        value = item.valueDecimal.toString();
    } else if (item.valueBoolean !== null) {
        value = item.valueBoolean ? "نعم" : "لا";
    } else if (item.valueDate) {
        value = item.valueDate.toISOString().split("T")[0];
    } else if (item.referenceId) {
        value = referenceLabelMap.get(item.referenceId) ?? null;
    }

    if (!value) {
        return null;
    }

    return {
        id: item.id,
        attributeId: item.categoryAttribute.id,
        name: item.categoryAttribute.name,
        value: item.categoryAttribute.unit
            ? `${value} ${item.categoryAttribute.unit}`
            : value,
    };
};

const mapPublicListingCardAttributes = (
    listing: PublicListingWithCardData,
    referenceLabelMap: Map<string, string>
): ListingCardAttribute[] => {
    return listing.listingAttributeValues
        .map((item) =>
            formatPublicListingAttributeValueForCard(item, referenceLabelMap)
        )
        .filter((item): item is ListingCardAttribute => item !== null)
        .slice(0, 6);
};

export const findUserById = async (userId: string) => {
    return prisma.user.findUnique({
        where: { id: userId },
    });
};

export const findGovernorateById = async (id: string) => {
    return prisma.governorate.findUnique({
        where: { id },
    });
};

export const findCityById = async (id: string) => {
    return prisma.city.findUnique({
        where: { id },
    });
};

export const findRegionById = async (id: string) => {
    return prisma.region.findUnique({
        where: { id },
    });
};

export const findCategoryById = async (id: string) => {
    return prisma.category.findUnique({
        where: { id },
        include: {
            categoryAttributes: {
                where: { isActive: true },
                orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
            },
            categories: true
        },
    });
};

export const findCategoryFilterableAttributes = async (categoryId: string) => {
    return prisma.categoryAttribute.findMany({
        where: {
            categoryId,
            isActive: true,
            isFilterable: true,
        },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        include: {
            categoryAttributeOptions: {
                where: { isActive: true },
                orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
            },
        },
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

export const findStoreCategoryById = async (id: string) => {
    return prisma.storeCategory.findUnique({
        where: { id },
        include: {
            categoryAttributes: {
                where: { isActive: true },
                orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
            },
        },
    });
};

export const findListingById = async (id: string) => {
    return prisma.listing.findUnique({
        where: { id },
        include: {
            category: {
                include: {
                    categoryAttributes: {
                        where: { isActive: true },
                        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
                    },
                },
            },
            store: true,
            storeCategory: {
                include: {
                    categoryAttributes: {
                        where: { isActive: true },
                        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
                    },
                },
            },
            listingImages: {
                orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
            },
            listingAttributeValues: {
                include: {
                    categoryAttribute: true,
                    categoryAttributeOption: true,
                    selectedOptions: {
                        include: {
                            option: true,
                        },
                    },
                },
            },
            governorate: true,
            city: true,
            region: true
        },
    });
};

export const findUserListingById = async (id: string, userId: string) => {
    return prisma.listing.findFirst({
        where: {
            id,
            userId,
        },
        include: {
            category: {
                include: {
                    categoryAttributes: {
                        where: { isActive: true },
                        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
                    },
                },
            },
            store: true,
            storeCategory: {
                include: {
                    categoryAttributes: {
                        where: { isActive: true },
                        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
                    },
                },
            },
            listingImages: {
                orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
            },
            listingAttributeValues: {
                include: {
                    categoryAttribute: true,
                    categoryAttributeOption: true,
                    selectedOptions: {
                        include: {
                            option: true,
                        },
                    },
                },
            },
            governorate: true,
            city: true,
            region: true
        },
    });
};

export const listUserListings = async (userId: string) => {
    return prisma.listing.findMany({
        where: { userId },
        orderBy: [{ createdAt: "desc" }],
        include: {
            category: true,
            store: true,
            storeCategory: true,
            listingImages: {
                orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
            },
            governorate: true,
            city: true,
            region: true
        },
    });
};

export const createListing = async (
    userId: string,
    payload: CreateListingInput
) => {
    return prisma.$transaction(async (tx) => {
        const listing = await tx.listing.create({
            data: {
                categoryId: payload.categoryId,
                userId,
                storeId: payload.storeId ?? null,
                storeCategoryId: payload.storeCategoryId ?? null,
                governorateId: payload.governorateId,
                cityId: payload.cityId,
                regionId: payload.regionId,
                sellerType: payload.sellerType,
                title: payload.title.trim(),
                description: payload.description.trim(),
                price: payload.price,
                currency: payload.currency,
                video: payload.video,
                condition: payload.condition,
                phone: payload.phone,
                whatsapp: payload.whatsapp,
                status:
                    payload.sellerType === "STORE"
                        ? ListingStatus.PUBLISHED
                        : ListingStatus.PENDING,
                publishedAt:
                    payload.sellerType === "STORE"
                        ? new Date()
                        : null,
                approvedAt:
                    payload.sellerType === "STORE"
                        ? new Date()
                        : null,
            },
            include: {
                governorate: true,
                city: true,
                region: true
            }
        });

        if (payload.imageUrls && payload.imageUrls.length > 0) {
            await tx.listingImage.createMany({
                data: payload.imageUrls.map((imageUrl, index) => ({
                    listingId: listing.id,
                    imageUrl,
                    sortOrder: index,
                    isCover: index === 0,
                })),
            });
        }

        return tx.listing.findUnique({
            where: { id: listing.id },
            include: {
                category: {
                    include: {
                        categoryAttributes: {
                            where: { isActive: true },
                            orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
                        },
                    },
                },
                store: true,
                storeCategory: {
                    include: {
                        categoryAttributes: {
                            where: { isActive: true },
                            orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
                        },
                    },
                },
                listingImages: {
                    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
                },
            },
        });
    });
};

export const updateListing = async (
    id: string,
    payload: UpdateListingInput
) => {
    return prisma.listing.update({
        where: { id },
        data: {
            categoryId: payload.categoryId,
            storeId: payload.storeId === undefined ? undefined : payload.storeId,
            storeCategoryId:
                payload.storeCategoryId === undefined ? undefined : payload.storeCategoryId,
            governorateId: payload.governorateId,
            cityId: payload.cityId,
            regionId: payload.regionId === undefined ? undefined : payload.regionId,
            sellerType: payload.sellerType,
            title: payload.title?.trim(),
            description: payload.description?.trim(),
            price: payload.price,
            currency: payload.currency,
            video: payload.video === undefined ? undefined : payload.video,
            condition: payload.condition,
            phone: payload.phone === undefined ? undefined : payload.phone,
            whatsapp: payload.whatsapp === undefined ? undefined : payload.whatsapp,
        },
        include: {
            category: {
                include: {
                    categoryAttributes: {
                        where: { isActive: true },
                        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
                    },
                },
            },
            store: true,
            storeCategory: {
                include: {
                    categoryAttributes: {
                        where: { isActive: true },
                        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
                    },
                },
            },
            listingImages: {
                orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
            },
            listingAttributeValues: {
                include: {
                    categoryAttribute: true,
                    categoryAttributeOption: true,
                    selectedOptions: {
                        include: {
                            option: true,
                        },
                    },
                },
            },
            governorate: true,
            city: true,
            region: true
        },
    });
};

export const replaceListingImages = async (listingId: string, imageUrls: string[]) => {
    return prisma.$transaction(async (tx) => {
        await tx.listingImage.deleteMany({
            where: { listingId },
        });

        await tx.listingImage.createMany({
            data: imageUrls.map((imageUrl, index) => ({
                listingId,
                imageUrl,
                sortOrder: index,
                isCover: index === 0,
            })),
        });

        return tx.listing.findUnique({
            where: { id: listingId },
            include: {
                listingImages: {
                    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
                },
            },
        });
    });
};

export const deleteListing = async (id: string) => {
    return prisma.listing.delete({
        where: { id },
    });
};

export const publishListing = async (id: string) => {
    return prisma.listing.update({
        where: { id },
        data: {
            status: ListingStatus.PUBLISHED,
            publishedAt: new Date(),
        },
        include: {
            category: {
                include: {
                    categoryAttributes: {
                        where: { isActive: true },
                        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
                    },
                },
            },
            store: true,
            storeCategory: {
                include: {
                    categoryAttributes: {
                        where: { isActive: true },
                        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
                    },
                },
            },
            listingImages: {
                orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
            },
            listingAttributeValues: {
                include: {
                    categoryAttribute: true,
                    categoryAttributeOption: true,
                    selectedOptions: {
                        include: {
                            option: true,
                        },
                    },
                },
            },
            governorate: true,
            city: true,
            region: true
        },
    });
};

export const countListingImages = async (listingId: string) => {
    return prisma.listingImage.count({
        where: { listingId },
    });
};

export const listPublishedListingsByCategoryIds = async (
    categoryIds: string[],
    query: GetPublishedListingsByCategoryQuery,
    options: PublishedListingsByCategoryRepositoryOptions
) => {
    const page = query.page;
    const limit = query.limit;
    const skip = (page - 1) * limit;

    const baseWhere = buildPublishedListingsByCategoryBaseWhere(categoryIds, query);

    const dynamicWhere =
        options.enableDynamicFilters
            ? buildPublishedListingsByCategoryDynamicWhere(query.filters)
            : [];

    const where: Prisma.ListingWhereInput = {
        AND: [baseWhere, ...dynamicWhere],
    };

    const [items, total] = await prisma.$transaction([
        prisma.listing.findMany({
            where,
            orderBy: buildPublishedListingsByCategoryOrderBy(query.sortBy),
            skip,
            take: limit,
            select: publicListingCardSelect,
        }),
        prisma.listing.count({
            where,
        }),
    ]);

    const referenceLabelMap = await buildListingReferenceLabelMap(items);

    return {
        items: items.map((listing) => ({
            ...listing,
            cardAttributes: mapPublicListingCardAttributes(
                listing,
                referenceLabelMap
            ),
        })),
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
};

export const searchPublishedListings = async (
    query: GetPublishedListingsByCategoryQuery & {
        q: string;
        categoryId?: string;
    },
    options: SearchPublishedListingsRepositoryOptions
) => {
    const page = query.page;
    const limit = query.limit;
    const skip = (page - 1) * limit;

    const baseWhere: Prisma.ListingWhereInput = {
        status: ListingStatus.PUBLISHED,
        ...(options.categoryIds?.length
            ? {
                categoryId: {
                    in: options.categoryIds,
                },
            }
            : {}),
        ...(query.governorateId ? { governorateId: query.governorateId } : {}),
        ...(query.cityId ? { cityId: query.cityId } : {}),
        ...(query.regionId ? { regionId: query.regionId } : {}),
        ...(query.condition ? { condition: query.condition } : {}),
        ...(query.sellerType ? { sellerType: query.sellerType } : {}),
        ...(query.minPrice !== undefined || query.maxPrice !== undefined
            ? {
                price: {
                    ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
                    ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
                },
            }
            : {}),
        OR: [
            {
                title: {
                    contains: query.q,
                    mode: "insensitive",
                },
            },
            {
                description: {
                    contains: query.q,
                    mode: "insensitive",
                },
            },
        ],
    };

    const dynamicWhere = options.enableDynamicFilters
        ? buildPublishedListingsByCategoryDynamicWhere(query.filters)
        : [];

    const where: Prisma.ListingWhereInput = {
        AND: [baseWhere, ...dynamicWhere],
    };

    const [items, total] = await prisma.$transaction([
        prisma.listing.findMany({
            where,
            orderBy: buildPublishedListingsByCategoryOrderBy(query.sortBy),
            skip,
            take: limit,
            select: publicListingCardSelect,
        }),
        prisma.listing.count({
            where,
        }),
    ]);

    const referenceLabelMap = await buildListingReferenceLabelMap(items);

    return {
        items: items.map((listing) => ({
            ...listing,
            cardAttributes: mapPublicListingCardAttributes(
                listing,
                referenceLabelMap
            ),
        })),
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
};