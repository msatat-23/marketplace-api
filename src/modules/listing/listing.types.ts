import {
    ListingCondition,
    ListingCurrency,
    ListingStatus,
    SellerType,
    CategoryAttributeDataType,
    CategoryAttributeReferenceSource,
} from "../../generated/prisma/client";

export type CreateListingInput = {
    categoryId: string;
    storeId?: string | null;
    storeCategoryId?: string | null;
    governorateId: string;
    cityId: string;
    regionId: string;
    sellerType: SellerType;
    title: string;
    description: string;
    price: number;
    currency: ListingCurrency;
    video?: string;
    condition: ListingCondition;
    phone?: string;
    whatsapp?: string;
    imageUrls?: string[];
};

export type UpdateListingInput = {
    categoryId?: string;
    storeId?: string | null;
    storeCategoryId?: string | null;
    governorateId?: string;
    cityId?: string;
    regionId?: string;
    sellerType?: SellerType;
    title?: string;
    description?: string;
    price?: number;
    currency?: ListingCurrency;
    video?: string | null;
    condition?: ListingCondition;
    phone?: string | null;
    whatsapp?: string | null;
    status?: ListingStatus;
};

export type ReplaceListingImagesInput = {
    imageUrls: string[];
};

export type ListingResolvedAttribute = {
    id: string;
    attributeId: string;
    name: string;
    value: string;
    showInCard: boolean;
};

export type ListingCategorySortBy =
    | "newest"
    | "oldest"
    | "price_asc"
    | "price_desc";

export type ListingDynamicFilterPrimitive =
    | string
    | string[]
    | number
    | boolean
    | {
        min?: number;
        max?: number;
    };

export type ListingDynamicFilters = Record<
    string,
    ListingDynamicFilterPrimitive
>;

export type GetPublishedListingsByCategoryQuery = {
    page: number;
    limit: number;
    sortBy: ListingCategorySortBy;
    minPrice?: number;
    maxPrice?: number;
    governorateId?: string;
    cityId?: string;
    regionId?: string;
    condition?: ListingCondition;
    sellerType?: SellerType;
    filters: ListingDynamicFilters;
};

export type ListingFilterOptionDto = {
    id: string;
    label: string;
};

export type ListingGlobalFilterDefinitionDto = {
    id:
    | "price"
    | "governorateId"
    | "cityId"
    | "regionId"
    | "condition"
    | "sellerType";
    name: string;
    type: "number-range" | "reference" | "select";
    options?: ListingFilterOptionDto[];
};

export type ListingAttributeFilterDefinitionDto = {
    id: string;
    name: string;
    dataType: CategoryAttributeDataType;
    referenceSource: CategoryAttributeReferenceSource | null;
    unit: string | null;
    dependsOnAttrId: string | null;
    options: ListingFilterOptionDto[];
};

export type ListingSortOptionDto = {
    id: ListingCategorySortBy;
    label: string;
};

export type PublishedCategoryListingsResponse<TItem> = {
    items: TItem[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
    availableFilters: {
        global: ListingGlobalFilterDefinitionDto[];
        attributes: ListingAttributeFilterDefinitionDto[];
    };
    sortOptions: ListingSortOptionDto[];
};

export type SearchPublishedListingsQuery = {
    q: string;
    categoryId?: string;
    page: number;
    limit: number;
    sortBy: ListingCategorySortBy;
    minPrice?: number;
    maxPrice?: number;
    governorateId?: string;
    cityId?: string;
    regionId?: string;
    condition?: ListingCondition;
    sellerType?: SellerType;
    filters: ListingDynamicFilters;
};