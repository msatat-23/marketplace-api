import { AppError } from "../../core/errors/app-error";
import * as repository from "./listing-image.repository";
import {
    CreateListingImageInput,
    CreateManyListingImagesInput,
    ReorderListingImagesInput,
    UpdateListingImageInput,
} from "./listing-image.types";

const MAX_IMAGES_PER_LISTING = 20;

const ensureListingOwnership = async (listingId: string, userId: string) => {
    const listing = await repository.findListingByIdAndUserId(listingId, userId);

    if (!listing) {
        throw new AppError("Listing not found", 404);
    }

    return listing;
};

const ensureImageOwnership = async (imageId: string, userId: string) => {
    const image = await repository.findListingImageById(imageId);

    if (!image) {
        throw new AppError("Listing image not found", 404);
    }

    const listing = await repository.findListingByIdAndUserId(image.listingId, userId);

    if (!listing) {
        throw new AppError("Listing not found", 404);
    }

    return { image, listing };
};

const ensureImageLimitNotExceeded = async (listingId: string, incomingCount: number) => {
    const currentCount = await repository.countListingImages(listingId);

    if (currentCount + incomingCount > MAX_IMAGES_PER_LISTING) {
        throw new AppError(
            `A listing cannot have more than ${MAX_IMAGES_PER_LISTING} images`,
            400
        );
    }
};

const ensureAtMostOneCoverInPayload = (images: { isCover?: boolean }[]) => {
    const coverCount = images.filter((image) => image.isCover).length;

    if (coverCount > 1) {
        throw new AppError("Only one image can be marked as cover", 400);
    }
};

export const listListingImages = async (listingId: string) => {
    return repository.listListingImages(listingId);
};

export const createListingImage = async (
    userId: string,
    listingId: string,
    payload: CreateListingImageInput
) => {
    const listing = await ensureListingOwnership(listingId, userId);

    await ensureImageLimitNotExceeded(listingId, 1);

    if (payload.isCover) {
        await repository.unsetCoverForListing(listingId);
    }

    const created = await repository.createListingImage(listingId, payload);

    // إذا هذه أول صورة في الإعلان ولم يُرسل isCover=true، نجعلها cover تلقائيًا
    if (listing.listingImages.length === 0 && !created.isCover) {
        await repository.unsetCoverForListing(listingId);
        return repository.setImageAsCover(created.id);
    }

    return created;
};

export const createManyListingImages = async (
    userId: string,
    listingId: string,
    payload: CreateManyListingImagesInput
) => {
    await ensureListingOwnership(listingId, userId);

    ensureAtMostOneCoverInPayload(payload.images);
    await ensureImageLimitNotExceeded(listingId, payload.images.length);

    const hasCover = payload.images.some((image) => image.isCover);

    if (hasCover) {
        await repository.unsetCoverForListing(listingId);
    }

    const images = await repository.createManyListingImages(listingId, payload.images);

    const hasAnyCover = images.some((image) => image.isCover);

    if (!hasAnyCover && images.length > 0) {
        await repository.unsetCoverForListing(listingId);
        await repository.setImageAsCover(images[0].id);
        return repository.listListingImages(listingId);
    }

    return images;
};

export const updateListingImage = async (
    userId: string,
    imageId: string,
    payload: UpdateListingImageInput
) => {
    const { image } = await ensureImageOwnership(imageId, userId);

    if (payload.isCover === true) {
        await repository.unsetCoverForListing(image.listingId);
    }

    const updated = await repository.updateListingImage(imageId, payload);

    return updated;
};

export const setListingImageAsCover = async (
    userId: string,
    imageId: string
) => {
    const { image } = await ensureImageOwnership(imageId, userId);

    await repository.unsetCoverForListing(image.listingId);
    return repository.setImageAsCover(imageId);
};

export const reorderListingImages = async (
    userId: string,
    listingId: string,
    payload: ReorderListingImagesInput
) => {
    const listing = await ensureListingOwnership(listingId, userId);

    const listingImageIds = new Set(listing.listingImages.map((image) => image.id));

    for (const item of payload.images) {
        if (!listingImageIds.has(item.id)) {
            throw new AppError("One or more images do not belong to this listing", 400);
        }
    }

    return repository.reorderListingImages(listingId, payload.images);
};

export const deleteListingImage = async (
    userId: string,
    imageId: string
) => {
    const { image, listing } = await ensureImageOwnership(imageId, userId);

    const deleted = await repository.deleteListingImage(imageId);

    const remainingImages = await repository.listListingImages(listing.id);

    if (image.isCover && remainingImages.length > 0) {
        await repository.unsetCoverForListing(listing.id);
        await repository.setImageAsCover(remainingImages[0].id);
    }

    return deleted;
};