export const uploadPurposes = [
    "user-avatar",
    "listing-image",
    "listing-video",
    "store-application-card",
    "store-card",
    "category-icon",
    "category-image",
    "store-category-icon",
    "store-category-image",
] as const;

export type UploadPurpose = (typeof uploadPurposes)[number];

export type SignUploadInput = {
    purpose: UploadPurpose;
    entityId?: string;
    fileName: string;
    mimeType: string;
    fileSize: number;
};

export type ConfirmUploadInput = {
    purpose: UploadPurpose;
    entityId?: string;
    secureUrl: string;
    publicId: string;
    resourceType: "image" | "video";
    bytes?: number;
    format?: string;
};

export type UploadPurposeConfig = {
    resourceType: "image" | "video";
    allowedMimeTypes: string[];
    maxFileSize: number;
};

export type DeleteCategoryIconParameters = {
    categoryId: string;
}