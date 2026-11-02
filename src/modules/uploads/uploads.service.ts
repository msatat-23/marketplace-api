import { randomUUID } from "crypto";
import { AppError } from "../../core/errors/app-error";
import { cloudinary } from "../../lib/cloudinary";
import * as repository from "./uploads.repository";
import { uploadPurposeConfigs } from "./uploads.constants";
import {
    ConfirmUploadInput,
    SignUploadInput,
    UploadPurpose,
} from "./uploads.types";

type AuthenticatedUser = {
    id: string;
    role: string;
};

const ensureUserExists = async (userId: string) => {
    const user = await repository.findUserById(userId);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    return user;
};

const ensureEntityIdExists = (entityId: string | undefined, purpose: UploadPurpose) => {
    if (!entityId) {
        throw new AppError(`entityId is required for ${purpose}`, 400);
    }

    return entityId;
};

const isAdmin = (user: AuthenticatedUser) => {
    return user.role === "ADMIN" || user.role === "SUPERADMIN";
};

const ensurePurposeAccess = async (
    user: AuthenticatedUser,
    input: SignUploadInput
) => {
    switch (input.purpose) {
        case "user-avatar": {
            await ensureUserExists(user.id);
            return {
                ownerId: user.id,
                folder: `marketplace/users/avatars/${user.id}`,
            };
        }

        case "listing-image":
        case "listing-video": {
            const entityId = ensureEntityIdExists(input.entityId, input.purpose);
            const listing = await repository.findListingByIdAndUserId(entityId, user.id);

            if (!listing) {
                throw new AppError("Listing not found", 404);
            }

            return {
                ownerId: listing.id,
                folder:
                    input.purpose === "listing-image"
                        ? `marketplace/listings/images/${listing.id}`
                        : `marketplace/listings/videos/${listing.id}`,
            };
        }

        case "store-application-card": {
            const entityId = ensureEntityIdExists(input.entityId, input.purpose);
            const storeApplication = await repository.findStoreApplicationByIdAndUserId(
                entityId,
                user.id
            );

            if (!storeApplication) {
                throw new AppError("Store application not found", 404);
            }

            return {
                ownerId: storeApplication.id,
                folder: `marketplace/store-applications/cards/${storeApplication.id}`,
            };
        }

        case "store-card": {
            const entityId = ensureEntityIdExists(input.entityId, input.purpose);
            const store = await repository.findStoreByIdAndUserId(entityId, user.id);

            if (!store) {
                throw new AppError("Store not found", 404);
            }

            return {
                ownerId: store.id,
                folder: `marketplace/stores/cards/${store.id}`,
            };
        }

        case "category-icon":
        case "category-image": {
            if (!isAdmin(user)) {
                throw new AppError("Forbidden", 403);
            }

            const entityId = ensureEntityIdExists(input.entityId, input.purpose);
            const category = await repository.findCategoryById(entityId);

            if (!category) {
                throw new AppError("Category not found", 404);
            }

            return {
                ownerId: category.id,
                folder:
                    input.purpose === "category-icon"
                        ? `marketplace/categories/icons/${category.id}`
                        : `marketplace/categories/images/${category.id}`,
            };
        }

        case "store-category-icon":
        case "store-category-image": {
            const entityId = ensureEntityIdExists(input.entityId, input.purpose);
            const storeCategory = await repository.findStoreCategoryById(entityId);

            if (!storeCategory) {
                throw new AppError("Store category not found", 404);
            }

            const userOwnsStore = storeCategory.store.userId === user.id;

            if (!userOwnsStore && !isAdmin(user)) {
                throw new AppError("Forbidden", 403);
            }

            return {
                ownerId: storeCategory.id,
                folder:
                    input.purpose === "store-category-icon"
                        ? `marketplace/store-categories/icons/${storeCategory.id}`
                        : `marketplace/store-categories/images/${storeCategory.id}`,
            };
        }

        default:
            throw new AppError("Unsupported upload purpose", 400);
    }
};

const validateUploadInput = (input: SignUploadInput) => {
    const config = uploadPurposeConfigs[input.purpose];

    if (!config) {
        throw new AppError("Unsupported upload purpose", 400);
    }

    if (!config.allowedMimeTypes.includes(input.mimeType)) {
        throw new AppError("File type is not allowed", 400);
    }

    if (input.fileSize > config.maxFileSize) {
        throw new AppError("File size exceeds the allowed limit", 400);
    }

    return config;
};

const buildPublicId = (folder: string, fileName: string) => {
    const sanitizedBaseName = fileName
        .replace(/\.[^/.]+$/, "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");

    const safeBaseName = sanitizedBaseName || "file";
    const uniqueId = randomUUID();

    return `${folder}/${safeBaseName}-${uniqueId}`;
};

const validateConfirmPayload = (input: ConfirmUploadInput) => {
    const config = uploadPurposeConfigs[input.purpose];

    if (!config) {
        throw new AppError("Unsupported upload purpose", 400);
    }

    if (config.resourceType !== input.resourceType) {
        throw new AppError("Uploaded resource type does not match the requested purpose", 400);
    }

    return config;
};

const ensurePublicIdMatchesPurpose = async (
    user: AuthenticatedUser,
    input: ConfirmUploadInput
) => {
    switch (input.purpose) {
        case "user-avatar": {
            const expectedPrefix = `marketplace/users/avatars/${user.id}/`;
            if (!input.publicId.startsWith(expectedPrefix)) {
                throw new AppError("Uploaded file path is invalid for this purpose", 400);
            }
            return;
        }

        case "listing-image":
        case "listing-video": {
            const entityId = ensureEntityIdExists(input.entityId, input.purpose);
            const listing = await repository.findListingByIdAndUserId(entityId, user.id);

            if (!listing) {
                throw new AppError("Listing not found", 404);
            }

            const expectedPrefix =
                input.purpose === "listing-image"
                    ? `marketplace/listings/images/${listing.id}/`
                    : `marketplace/listings/videos/${listing.id}/`;

            if (!input.publicId.startsWith(expectedPrefix)) {
                throw new AppError("Uploaded file path is invalid for this purpose", 400);
            }

            return;
        }

        case "store-application-card": {
            const entityId = ensureEntityIdExists(input.entityId, input.purpose);
            const storeApplication = await repository.findStoreApplicationByIdAndUserId(
                entityId,
                user.id
            );

            if (!storeApplication) {
                throw new AppError("Store application not found", 404);
            }

            const expectedPrefix = `marketplace/store-applications/cards/${storeApplication.id}/`;

            if (!input.publicId.startsWith(expectedPrefix)) {
                throw new AppError("Uploaded file path is invalid for this purpose", 400);
            }

            return;
        }

        case "store-card": {
            const entityId = ensureEntityIdExists(input.entityId, input.purpose);
            const store = await repository.findStoreByIdAndUserId(entityId, user.id);

            if (!store) {
                throw new AppError("Store not found", 404);
            }

            const expectedPrefix = `marketplace/stores/cards/${store.id}/`;

            if (!input.publicId.startsWith(expectedPrefix)) {
                throw new AppError("Uploaded file path is invalid for this purpose", 400);
            }

            return;
        }

        case "category-icon":
        case "category-image": {
            if (!isAdmin(user)) {
                throw new AppError("Forbidden", 403);
            }

            const entityId = ensureEntityIdExists(input.entityId, input.purpose);
            const category = await repository.findCategoryById(entityId);

            if (!category) {
                throw new AppError("Category not found", 404);
            }

            const expectedPrefix =
                input.purpose === "category-icon"
                    ? `marketplace/categories/icons/${category.id}/`
                    : `marketplace/categories/images/${category.id}/`;

            if (!input.publicId.startsWith(expectedPrefix)) {
                throw new AppError("Uploaded file path is invalid for this purpose", 400);
            }

            return;
        }

        case "store-category-icon":
        case "store-category-image": {
            const entityId = ensureEntityIdExists(input.entityId, input.purpose);
            const storeCategory = await repository.findStoreCategoryById(entityId);

            if (!storeCategory) {
                throw new AppError("Store category not found", 404);
            }

            const userOwnsStore = storeCategory.store.userId === user.id;

            if (!userOwnsStore && !isAdmin(user)) {
                throw new AppError("Forbidden", 403);
            }

            const expectedPrefix =
                input.purpose === "store-category-icon"
                    ? `marketplace/store-categories/icons/${storeCategory.id}/`
                    : `marketplace/store-categories/images/${storeCategory.id}/`;

            if (!input.publicId.startsWith(expectedPrefix)) {
                throw new AppError("Uploaded file path is invalid for this purpose", 400);
            }

            return;
        }

        default:
            throw new AppError("Unsupported upload purpose", 400);
    }
};

export const createUploadSignature = async (
    user: AuthenticatedUser,
    input: SignUploadInput
) => {
    await ensureUserExists(user.id);

    const config = validateUploadInput(input);
    const accessData = await ensurePurposeAccess(user, input);

    const timestamp = Math.floor(Date.now() / 1000);
    const publicId = buildPublicId(accessData.folder, input.fileName);

    const paramsToSign = {
        folder: accessData.folder,
        public_id: publicId,
        timestamp,
    };

    const signature = cloudinary.utils.api_sign_request(
        paramsToSign,
        process.env.CLOUDINARY_API_SECRET as string
    );

    return {
        cloudName: process.env.CLOUDINARY_CLOUD_NAME,
        apiKey: process.env.CLOUDINARY_API_KEY,
        timestamp,
        signature,
        folder: accessData.folder,
        publicId,
        resourceType: config.resourceType,
        uploadUrl: `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/${config.resourceType}/upload`,
        purpose: input.purpose,
        entityId: input.entityId ?? null,
        constraints: {
            allowedMimeTypes: config.allowedMimeTypes,
            maxFileSize: config.maxFileSize,
        },
    };
};

export const confirmUploadedFile = async (
    user: AuthenticatedUser,
    input: ConfirmUploadInput
) => {
    await ensureUserExists(user.id);
    validateConfirmPayload(input);
    await ensurePublicIdMatchesPurpose(user, input);

    switch (input.purpose) {
        case "user-avatar": {
            const updatedUser = await repository.updateUserAvatar(user.id, input.secureUrl);

            return {
                purpose: input.purpose,
                entityId: updatedUser.id,
                secureUrl: updatedUser.avatarUrl,
            };
        }

        case "listing-image": {
            const listingId = ensureEntityIdExists(input.entityId, input.purpose);
            const listing = await repository.findListingByIdAndUserId(listingId, user.id);

            if (!listing) {
                throw new AppError("Listing not found", 404);
            }

            const imagesCount = await repository.countListingImages(listing.id);

            const createdImage = await repository.createListingImage(listing.id, {
                imageUrl: input.secureUrl,
                sortOrder: imagesCount,
                isCover: imagesCount === 0,
            });

            return {
                purpose: input.purpose,
                entityId: listing.id,
                data: createdImage,
            };
        }

        case "listing-video": {
            const listingId = ensureEntityIdExists(input.entityId, input.purpose);
            const listing = await repository.findListingByIdAndUserId(listingId, user.id);

            if (!listing) {
                throw new AppError("Listing not found", 404);
            }

            const updatedListing = await repository.updateListingVideo(
                listing.id,
                input.secureUrl
            );

            return {
                purpose: input.purpose,
                entityId: updatedListing.id,
                secureUrl: updatedListing.video,
            };
        }

        case "store-application-card": {
            const storeApplicationId = ensureEntityIdExists(input.entityId, input.purpose);
            const storeApplication = await repository.findStoreApplicationByIdAndUserId(
                storeApplicationId,
                user.id
            );

            if (!storeApplication) {
                throw new AppError("Store application not found", 404);
            }

            const updatedStoreApplication = await repository.updateStoreApplicationCard(
                storeApplication.id,
                input.secureUrl
            );

            return {
                purpose: input.purpose,
                entityId: updatedStoreApplication.id,
                secureUrl: updatedStoreApplication.cardImageUrl,
            };
        }

        case "store-card": {
            const storeId = ensureEntityIdExists(input.entityId, input.purpose);
            const store = await repository.findStoreByIdAndUserId(storeId, user.id);

            if (!store) {
                throw new AppError("Store not found", 404);
            }

            const updatedStore = await repository.updateStoreCard(store.id, input.secureUrl);

            return {
                purpose: input.purpose,
                entityId: updatedStore.id,
                secureUrl: updatedStore.cardImageUrl,
            };
        }

        case "category-icon": {
            if (!isAdmin(user)) {
                throw new AppError("Forbidden", 403);
            }

            const categoryId = ensureEntityIdExists(input.entityId, input.purpose);
            const category = await repository.findCategoryById(categoryId);

            if (!category) {
                throw new AppError("Category not found", 404);
            }

            const updatedCategory = await repository.updateCategoryIcon(
                category.id,
                input.secureUrl
            );

            return {
                purpose: input.purpose,
                entityId: updatedCategory.id,
                secureUrl: updatedCategory.iconUrl,
            };
        }

        case "store-category-icon": {
            const storeCategoryId = ensureEntityIdExists(input.entityId, input.purpose);
            const storeCategory = await repository.findStoreCategoryById(storeCategoryId);

            if (!storeCategory) {
                throw new AppError("Store category not found", 404);
            }

            const userOwnsStore = storeCategory.store.userId === user.id;

            if (!userOwnsStore && !isAdmin(user)) {
                throw new AppError("Forbidden", 403);
            }

            const updatedStoreCategory = await repository.updateStoreCategoryIcon(
                storeCategory.id,
                input.secureUrl
            );

            return {
                purpose: input.purpose,
                entityId: updatedStoreCategory.id,
                secureUrl: updatedStoreCategory.iconUrl,
            };
        }

        case "category-image":
        case "store-category-image":
            throw new AppError(
                `The ${input.purpose} confirm flow is not available yet because the target field does not exist in the current schema`,
                400
            );

        default:
            throw new AppError("Unsupported upload purpose", 400);
    }
};

export async function deleteCategoryIconService(
    categoryId: string,
) {
    try {
        return await repository.deleteCategoryIcon(categoryId);
    } catch {
        throw new AppError(
            "Category not found"
        );
    }
}