import {
    ListingStatus,
    Prisma,
    type Listing,
} from "../../generated/prisma/client";
import { prisma } from "../../lib/prisma";
import { HomeListingCursorPayload } from "./home.types";

type ListingCardAttribute = {
    id: string;
    attributeId: string;
    name: string;
    value: string;
};

const homeSectionSelect: Prisma.CategorySelect = {
    id: true,
    parentId: true,
    name: true,
    description: true,
    iconUrl: true,
    homeSortOrder: true,
    sortOrder: true,
};

const homeListingSelect = {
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

type HomeListingWithCardData = Prisma.ListingGetPayload<{
    select: typeof homeListingSelect;
}>;

type ListingAttributeValueForCard =
    HomeListingWithCardData["listingAttributeValues"][number];

const homeListingOrderBy: Prisma.ListingOrderByWithRelationInput[] = [
    { isFeatured: "desc" },
    { publishedAt: { sort: "desc", nulls: "last" } },
    { createdAt: "desc" },
    { id: "desc" },
];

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

const buildReferenceLabelMap = async (
    listings: HomeListingWithCardData[]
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

const formatListingAttributeValueForCard = (
    item: ListingAttributeValueForCard,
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

const mapListingCardAttributes = (
    listing: HomeListingWithCardData,
    referenceLabelMap: Map<string, string>
): ListingCardAttribute[] => {
    return listing.listingAttributeValues
        .map((item) => formatListingAttributeValueForCard(item, referenceLabelMap))
        .filter((item): item is ListingCardAttribute => item !== null)
        .slice(0, 6);
};

const getBaseWhere = (
    categoryIds: string[],
    cityId?: string
): Prisma.ListingWhereInput => ({
    categoryId: {
        in: categoryIds,
    },
    status: ListingStatus.PUBLISHED,
    category: {
        isActive: true,
    },
    ...(cityId ? { cityId } : {}),
});

const buildCursorWhere = (
    categoryIds: string[],
    cursor: HomeListingCursorPayload,
    cityId?: string
): Prisma.ListingWhereInput => {
    const baseWhere = getBaseWhere(categoryIds, cityId);

    const sameFeaturedBranch: Prisma.ListingWhereInput = {
        AND: [
            { isFeatured: cursor.isFeatured },
            {
                OR: cursor.publishedAt
                    ? [
                        {
                            publishedAt: {
                                lt: new Date(cursor.publishedAt),
                            },
                        },
                        {
                            publishedAt: new Date(cursor.publishedAt),
                            createdAt: {
                                lt: new Date(cursor.createdAt),
                            },
                        },
                        {
                            publishedAt: new Date(cursor.publishedAt),
                            createdAt: new Date(cursor.createdAt),
                            id: {
                                lt: cursor.id,
                            },
                        },
                    ]
                    : [
                        {
                            publishedAt: null,
                            createdAt: {
                                lt: new Date(cursor.createdAt),
                            },
                        },
                        {
                            publishedAt: null,
                            createdAt: new Date(cursor.createdAt),
                            id: {
                                lt: cursor.id,
                            },
                        },
                    ],
            },
        ],
    };

    const orConditions: Prisma.ListingWhereInput[] = [sameFeaturedBranch];

    if (cursor.isFeatured) {
        orConditions.unshift({
            isFeatured: false,
        });
    }

    return {
        AND: [
            baseWhere,
            {
                OR: orConditions,
            },
        ],
    };
};

export const findHomeSections = async (limit?: number) => {
    return prisma.category.findMany({
        where: {
            showOnHome: true,
            isActive: true,
            parentId: null,
        },
        orderBy: [
            { homeSortOrder: "asc" },
            { sortOrder: "asc" },
            { createdAt: "desc" },
        ],
        take: limit,
        select: homeSectionSelect,
    });
};

export const findHomeSectionById = async (categoryId: string) => {
    return prisma.category.findFirst({
        where: {
            id: categoryId,
            showOnHome: true,
            isActive: true,
            parentId: null,
        },
        select: homeSectionSelect,
    });
};

export const findActiveChildCategories = async (parentId: string) => {
    return prisma.category.findMany({
        where: {
            parentId,
            isActive: true,
        },
        select: {
            id: true,
        },
    });
};

export const findHomeSectionListings = async (input: {
    categoryIds: string[];
    limit: number;
    cursor?: HomeListingCursorPayload;
    cityId?: string;
}) => {
    const where = input.cursor
        ? buildCursorWhere(input.categoryIds, input.cursor, input.cityId)
        : getBaseWhere(input.categoryIds, input.cityId);

    const items = await prisma.listing.findMany({
        where,
        orderBy: homeListingOrderBy,
        take: input.limit + 1,
        select: homeListingSelect,
    });

    const slicedItems = items.slice(0, input.limit);
    const referenceLabelMap = await buildReferenceLabelMap(slicedItems);

    const visibleItems = slicedItems.map((listing) => ({
        ...listing,
        cardAttributes: mapListingCardAttributes(listing, referenceLabelMap),
    }));

    const hasMore = items.length > input.limit;

    return {
        items: visibleItems,
        hasMore,
    };
};

export const countHomeSectionListings = async (
    categoryIds: string[],
    cityId?: string
) => {
    return prisma.listing.count({
        where: getBaseWhere(categoryIds, cityId),
    });
};

export const buildNextCursorFromListing = (
    listing: Pick<Listing, "id" | "isFeatured" | "publishedAt" | "createdAt">
): HomeListingCursorPayload => {
    return {
        id: listing.id,
        isFeatured: listing.isFeatured,
        publishedAt: listing.publishedAt
            ? listing.publishedAt.toISOString()
            : null,
        createdAt: listing.createdAt.toISOString(),
    };
};