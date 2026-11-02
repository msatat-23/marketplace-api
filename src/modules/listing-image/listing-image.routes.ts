import { Router } from "express";
import { authMiddleware } from "../../core/middleware/auth.middleware";
import { validate } from "../../core/middleware/validate.middleware";
import * as listingImageController from "./listing-image.controller";
import {
    createListingImageSchema,
    createManyListingImagesSchema,
    reorderListingImagesSchema,
    updateListingImageSchema,
} from "./listing-image.validation";

const router = Router();

router.get(
    "/listings/:listingId/images",
    listingImageController.listListingImages
);

router.post(
    "/listings/:listingId/images",
    authMiddleware,
    validate(createListingImageSchema),
    listingImageController.createListingImage
);

router.post(
    "/listings/:listingId/images/bulk",
    authMiddleware,
    validate(createManyListingImagesSchema),
    listingImageController.createManyListingImages
);

router.patch(
    "/listing-images/:id",
    authMiddleware,
    validate(updateListingImageSchema),
    listingImageController.updateListingImage
);

router.patch(
    "/listing-images/:id/cover",
    authMiddleware,
    listingImageController.setListingImageAsCover
);

router.patch(
    "/listings/:listingId/images/reorder",
    authMiddleware,
    validate(reorderListingImagesSchema),
    listingImageController.reorderListingImages
);

router.delete(
    "/listing-images/:id",
    authMiddleware,
    listingImageController.deleteListingImage
);

export default router;