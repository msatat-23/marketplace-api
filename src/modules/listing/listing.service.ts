import { AppError } from "../../core/errors/app-error";
import { ListingStatus } from "../../generated/prisma/client";
import * as repository from "./listing.repository";
import {
    CreateListingInput,
    GetPublishedListingsByCategoryQuery,
    ListingAttributeFilterDefinitionDto,
    ListingGlobalFilterDefinitionDto,
    ListingSortOptionDto,
    ReplaceListingImagesInput,
    SearchPublishedListingsQuery,
    UpdateListingInput,
} from "./listing.types";

type FindUserListingByIdResult = Awaited<
    ReturnType<typeof repository.findUserListingById>
>;

type ListingWithRelations = NonNullable<FindUserListingByIdResult>;

type ListingAttributeValueItem =
    ListingWithRelations["listingAttributeValues"][number];

const ensureGovernorateExists = async (governorateId: string) => {
    const governorate = await repository.findGovernorateById(governorateId);

    if (!governorate) {
        throw new AppError("Governorate not found", 404);
    }

    return governorate;
};

const ensureCityExists = async (cityId: string) => {
    const city = await repository.findCityById(cityId);

    if (!city) {
        throw new AppError("City not found", 404);
    }

    return city;
};

const ensureRegionExists = async (regionId: string) => {
    const region = await repository.findRegionById(regionId);

    if (!region) {
        throw new AppError("Region not found", 404);
    }

    return region;
};

const ensureListingLocationValid = async (input: {
    governorateId: string;
    cityId: string;
    regionId?: string | null;
}) => {
    await ensureGovernorateExists(input.governorateId);

    const city = await ensureCityExists(input.cityId);

    if (city.governorateId !== input.governorateId) {
        throw new AppError("City does not belong to the given governorate", 400);
    }

    if (input.regionId) {
        const region = await ensureRegionExists(input.regionId);

        if (region.cityId !== input.cityId) {
            throw new AppError("Region does not belong to the given city", 400);
        }
    }
};

const ensureUserExists = async (userId: string) => {
    const user = await repository.findUserById(userId);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    return user;
};

const ensureCategoryExists = async (categoryId: string) => {
    const category = await repository.findCategoryById(categoryId);

    if (!category || !category.isActive) {
        throw new AppError("Category not found", 404);
    }

    return category;
};

const ensureStoreOwnershipIfProvided = async (
    userId: string,
    storeId?: string | null
) => {
    if (!storeId) {
        return null;
    }

    const store = await repository.findStoreByIdAndUserId(storeId, userId);

    if (!store) {
        throw new AppError("Store not found", 404);
    }

    return store;
};

const ensureStoreCategoryValidIfProvided = async (input: {
    storeCategoryId?: string | null;
    storeId?: string | null;
}) => {
    if (!input.storeCategoryId) {
        return null;
    }

    const storeCategory = await repository.findStoreCategoryById(input.storeCategoryId);

    if (!storeCategory) {
        throw new AppError("Store category not found", 404);
    }

    if (!input.storeId) {
        throw new AppError("storeId is required when storeCategoryId is provided", 400);
    }

    if (storeCategory.storeId !== input.storeId) {
        throw new AppError("Store category does not belong to the given store", 400);
    }

    if (!storeCategory.isActive) {
        throw new AppError("Store category is not active", 400);
    }

    return storeCategory;
};

const validateSellerType = (input: {
    sellerType: string;
    storeId?: string | null;
    storeCategoryId?: string | null;
}) => {
    if (input.sellerType === "USER") {
        if (input.storeId || input.storeCategoryId) {
            throw new AppError(
                "storeId and storeCategoryId must not be provided when sellerType is USER",
                400
            );
        }
        return;
    }

    if (input.sellerType === "STORE") {
        if (!input.storeId) {
            throw new AppError("storeId is required when sellerType is STORE", 400);
        }
        return;
    }

    throw new AppError("Invalid seller type", 400);
};

const ensureListingEditable = async (
    listing: FindUserListingByIdResult
): Promise<ListingWithRelations> => {
    if (!listing) {
        throw new AppError("Listing not found", 404);
    }

    if (listing.status === "PUBLISHED" || listing.status === "SOLDOUT") {
        throw new AppError("Published or sold listings cannot be edited directly", 400);
    }

    return listing;
};

const ensureListingCanBePublished = async (
    listing: FindUserListingByIdResult
): Promise<ListingWithRelations> => {
    if (!listing) {
        throw new AppError("Listing not found", 404);
    }

    if (listing.status === ListingStatus.PUBLISHED) {
        throw new AppError("Listing is already published", 400);
    }

    if (!listing.title?.trim()) {
        throw new AppError("Listing title is required", 400);
    }

    if (!listing.description?.trim()) {
        throw new AppError("Listing description is required", 400);
    }

    if (!listing.price) {
        throw new AppError("Listing price is required", 400);
    }

    const imagesCount = listing.listingImages.length;
    if (imagesCount === 0) {
        throw new AppError("At least one listing image is required before publish", 400);
    }

    const requiredAttributes = [
        ...listing.category.categoryAttributes.filter((attr) => attr.isRequired),
        ...(listing.storeCategory?.categoryAttributes?.filter((attr) => attr.isRequired) ?? []),
    ];

    for (const attribute of requiredAttributes) {
        const value = listing.listingAttributeValues.find(
            (item) => item.categoryAttributeId === attribute.id
        ) as ListingAttributeValueItem | undefined;

        if (!value) {
            throw new AppError(`Missing required attribute: ${attribute.name}`, 400);
        }

        switch (attribute.dataType) {
            case "TEXT":
            case "LONG_TEXT":
                if (!value.valueText) {
                    throw new AppError(
                        `Missing required value for attribute: ${attribute.name}`,
                        400
                    );
                }
                break;

            case "NUMBER":
                if (value.valueInt == null && value.valueDecimal == null) {
                    throw new AppError(
                        `Missing required value for attribute: ${attribute.name}`,
                        400
                    );
                }
                break;

            case "BOOLEAN":
                if (value.valueBoolean == null) {
                    throw new AppError(
                        `Missing required value for attribute: ${attribute.name}`,
                        400
                    );
                }
                break;

            case "DATE":
                if (value.valueDate == null) {
                    throw new AppError(
                        `Missing required value for attribute: ${attribute.name}`,
                        400
                    );
                }
                break;

            case "SELECT":
                if (!value.optionId) {
                    throw new AppError(
                        `Missing required option for attribute: ${attribute.name}`,
                        400
                    );
                }
                break;

            case "MULTI_SELECT": {
                const selectedOptionsCount = Array.isArray(
                    (value as { selectedOptions?: unknown[] }).selectedOptions
                )
                    ? (value as { selectedOptions?: unknown[] }).selectedOptions!.length
                    : 0;

                if (selectedOptionsCount === 0) {
                    throw new AppError(
                        `Missing required options for attribute: ${attribute.name}`,
                        400
                    );
                }

                break;
            }

            case "REFERENCE":
                if (!value.referenceId) {
                    throw new AppError(
                        `Missing required reference for attribute: ${attribute.name}`,
                        400
                    );
                }
                break;
        }
    }

    return listing;
};

const buildGlobalFilterDefinitions = (): ListingGlobalFilterDefinitionDto[] => {
    return [
        {
            id: "price",
            name: "السعر",
            type: "number-range",
        },
        {
            id: "governorateId",
            name: "المحافظة",
            type: "reference",
        },
        {
            id: "cityId",
            name: "المدينة",
            type: "reference",
        },
        {
            id: "regionId",
            name: "المنطقة",
            type: "reference",
        },
        {
            id: "condition",
            name: "الحالة",
            type: "select",
            options: [
                { id: "NEW", label: "جديد" },
                { id: "USED", label: "مستعمل" },
            ],
        },
        {
            id: "sellerType",
            name: "نوع البائع",
            type: "select",
            options: [
                { id: "USER", label: "مستخدم" },
                { id: "STORE", label: "متجر" },
            ],
        },
    ];
};

const buildSortOptions = (): ListingSortOptionDto[] => {
    return [
        { id: "newest", label: "الأحدث" },
        { id: "oldest", label: "الأقدم" },
        { id: "price_asc", label: "السعر: الأقل أولًا" },
        { id: "price_desc", label: "السعر: الأعلى أولًا" },
    ];
};

const buildAttributeFilterDefinitions = async (
    categoryId: string
): Promise<ListingAttributeFilterDefinitionDto[]> => {
    const attributes = await repository.findCategoryFilterableAttributes(categoryId);

    return attributes.map((attribute) => ({
        id: attribute.id,
        name: attribute.name,
        dataType: attribute.dataType,
        referenceSource: attribute.referenceSource,
        unit: attribute.unit,
        dependsOnAttrId: attribute.dependsOnAttrId,
        options: attribute.categoryAttributeOptions.map((option) => ({
            id: option.id,
            label: option.value,
        })),
    }));
};

export const createListing = async (
    userId: string,
    payload: CreateListingInput
) => {
    await ensureUserExists(userId);
    await ensureCategoryExists(payload.categoryId);
    await ensureListingLocationValid({
        governorateId: payload.governorateId,
        cityId: payload.cityId,
        regionId: payload.regionId,
    });
    await ensureStoreOwnershipIfProvided(userId, payload.storeId);
    await ensureStoreCategoryValidIfProvided({
        storeCategoryId: payload.storeCategoryId,
        storeId: payload.storeId,
    });

    validateSellerType({
        sellerType: payload.sellerType,
        storeId: payload.storeId,
        storeCategoryId: payload.storeCategoryId,
    });

    return repository.createListing(userId, payload);
};

export const getMyListings = async (userId: string) => {
    await ensureUserExists(userId);
    return repository.listUserListings(userId);
};

export const getMyListingById = async (userId: string, listingId: string) => {
    const listing = await repository.findUserListingById(listingId, userId);

    if (!listing) {
        throw new AppError("Listing not found", 404);
    }

    return listing;
};

export const updateMyListing = async (
    userId: string,
    listingId: string,
    payload: UpdateListingInput
) => {
    const listing = await repository.findUserListingById(listingId, userId);
    const safeListing = await ensureListingEditable(listing);

    const nextCategoryId = payload.categoryId ?? safeListing.categoryId;
    const nextStoreId =
        payload.storeId === undefined ? safeListing.storeId : payload.storeId;
    const nextStoreCategoryId =
        payload.storeCategoryId === undefined
            ? safeListing.storeCategoryId
            : payload.storeCategoryId;
    const nextSellerType = payload.sellerType ?? safeListing.sellerType;

    const nextGovernorateId = payload.governorateId ?? safeListing.governorateId;
    const nextCityId = payload.cityId ?? safeListing.cityId;
    const nextRegionId =
        payload.regionId === undefined ? safeListing.regionId : payload.regionId;

    await ensureCategoryExists(nextCategoryId);
    await ensureListingLocationValid({
        governorateId: nextGovernorateId,
        cityId: nextCityId,
        regionId: nextRegionId,
    });
    await ensureStoreOwnershipIfProvided(userId, nextStoreId);
    await ensureStoreCategoryValidIfProvided({
        storeCategoryId: nextStoreCategoryId,
        storeId: nextStoreId,
    });

    validateSellerType({
        sellerType: nextSellerType,
        storeId: nextStoreId,
        storeCategoryId: nextStoreCategoryId,
    });

    return repository.updateListing(listingId, payload);
};

export const replaceMyListingImages = async (
    userId: string,
    listingId: string,
    payload: ReplaceListingImagesInput
) => {
    const listing = await repository.findUserListingById(listingId, userId);
    await ensureListingEditable(listing);

    return repository.replaceListingImages(listingId, payload.imageUrls);
};

export const deleteMyListing = async (userId: string, listingId: string) => {
    const listing = await repository.findUserListingById(listingId, userId);

    if (!listing) {
        throw new AppError("Listing not found", 404);
    }

    if (listing.status === ListingStatus.PUBLISHED) {
        throw new AppError("Published listings cannot be deleted directly", 400);
    }

    return repository.deleteListing(listingId);
};

export const publishMyListing = async (userId: string, listingId: string) => {
    const listing = await repository.findUserListingById(listingId, userId);
    const safeListing = await ensureListingCanBePublished(listing);

    if (safeListing.sellerType === "USER") {
        throw new AppError(
            "User listings require admin review before publishing",
            400
        );
    }

    return repository.publishListing(listingId);
};

const collectDescendantCategoryIds = async (rootId: string) => {
    const rootCategory = await repository.findCategoryById(rootId);

    if (!rootCategory || !rootCategory.isActive) {
        throw new AppError("Category not found", 404);
    }

    const { prisma } = await import("../../lib/prisma");

    const allCategories = await prisma.category.findMany({
        where: {
            isActive: true,
        },
        select: {
            id: true,
            parentId: true,
        },
    });

    const childrenMap = new Map<string | null, string[]>();

    for (const category of allCategories) {
        const bucket = childrenMap.get(category.parentId) ?? [];
        bucket.push(category.id);
        childrenMap.set(category.parentId, bucket);
    }

    const result = [rootId];
    const stack = [...(childrenMap.get(rootId) ?? [])];

    while (stack.length > 0) {
        const currentId = stack.pop()!;
        result.push(currentId);
        const children = childrenMap.get(currentId) ?? [];
        stack.push(...children);
    }

    return result;
};

export const getPublishedListingsByCategory = async (
    categoryId: string,
    query: GetPublishedListingsByCategoryQuery
) => {
    const category = await ensureCategoryExists(categoryId);
    const categoryIds = await collectDescendantCategoryIds(categoryId);
    const isLeafCategory = category.categories.length === 0;

    const result = await repository.listPublishedListingsByCategoryIds(
        categoryIds,
        query,
        {
            enableDynamicFilters: isLeafCategory,
            requestedCategoryId: categoryId,
        }
    );

    const globalFilters = buildGlobalFilterDefinitions();
    const attributeFilters = isLeafCategory
        ? await buildAttributeFilterDefinitions(categoryId)
        : [];

    return {
        items: result.items,
        pagination: result.pagination,
        availableFilters: {
            global: globalFilters,
            attributes: attributeFilters,
        },
        sortOptions: buildSortOptions(),
    };
};

export const getPublicListingDetails = async (listingId: string) => {
    const listing = await repository.findPublicListingDetailsById(listingId);

    if (!listing) {
        throw new AppError("Listing not found", 404);
    }

    return listing;
};

export const searchPublishedListings = async (
    query: SearchPublishedListingsQuery
) => {
    let categoryIds: string[] | undefined;
    let attributeFilters: ListingAttributeFilterDefinitionDto[] = [];

    if (query.categoryId) {
        const category = await ensureCategoryExists(query.categoryId);
        categoryIds = await collectDescendantCategoryIds(query.categoryId);

        const isLeafCategory = category.categories.length === 0;

        attributeFilters = isLeafCategory
            ? await buildAttributeFilterDefinitions(query.categoryId)
            : [];
    }

    const result = await repository.searchPublishedListings(query, {
        categoryIds,
        enableDynamicFilters: Boolean(
            query.categoryId && attributeFilters.length > 0
        ),
    });

    return {
        items: result.items,
        pagination: result.pagination,
        availableFilters: {
            global: buildGlobalFilterDefinitions(),
            attributes: attributeFilters,
        },
        sortOptions: buildSortOptions(),
    };
};