import { UploadPurpose, UploadPurposeConfig } from "./uploads.types";

const MB = 1024 * 1024;

export const uploadPurposeConfigs: Record<UploadPurpose, UploadPurposeConfig> = {
    "user-avatar": {
        resourceType: "image",
        allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
        maxFileSize: 2 * MB,
    },
    "listing-image": {
        resourceType: "image",
        allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
        maxFileSize: 10 * MB,
    },
    "listing-video": {
        resourceType: "video",
        allowedMimeTypes: ["video/mp4", "video/webm", "video/quicktime"],
        maxFileSize: 100 * MB,
    },
    "store-application-card": {
        resourceType: "image",
        allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
        maxFileSize: 5 * MB,
    },
    "store-card": {
        resourceType: "image",
        allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
        maxFileSize: 5 * MB,
    },
    "category-icon": {
        resourceType: "image",
        allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/svg+xml"],
        maxFileSize: 2 * MB,
    },
    "category-image": {
        resourceType: "image",
        allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
        maxFileSize: 5 * MB,
    },
    "store-category-icon": {
        resourceType: "image",
        allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/svg+xml"],
        maxFileSize: 2 * MB,
    },
    "store-category-image": {
        resourceType: "image",
        allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
        maxFileSize: 5 * MB,
    },
};