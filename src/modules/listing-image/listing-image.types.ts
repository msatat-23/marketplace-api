export type CreateListingImageInput = {
    imageUrl: string;
    sortOrder?: number;
    isCover?: boolean;
};

export type CreateManyListingImagesInput = {
    images: CreateListingImageInput[];
};

export type UpdateListingImageInput = {
    imageUrl?: string;
    sortOrder?: number;
    isCover?: boolean;
};

export type ReorderListingImagesInput = {
    images: {
        id: string;
        sortOrder: number;
    }[];
};