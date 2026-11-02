export type StoreCityDto = {
    id: string;
    name: string;
};

export type StoreListItemDto = {
    id: string;
    name: string;
    storeType: string;
    description: string;
    cardImageUrl: string;
    logoUrl: string | null;
    coverUrl: string | null;
    isVerified: boolean;
    city: StoreCityDto;
    listingsCount: number;
    followersCount: number;
    createdAt: Date;
};

export type StorePaginationDto = {
    limit: number;
    nextCursor: string | null;
    hasMore: boolean;
};

export type StoreListResponseDto = {
    items: Omit<StoreListItemDto, 'createdAt'>[];
    totalItems: number;
    pagination: StorePaginationDto;
};

export type ListStoresQuery = {
    cityId?: string | null;
    limit: number;
    cursor?: string | null;
};