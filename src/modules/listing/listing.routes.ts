import { Router } from "express";
import { authMiddleware } from "../../core/middleware/auth.middleware";
import { validate } from "../../core/middleware/validate.middleware";
import * as listingController from "./listing.controller";
import {
    createListingSchema,
    replaceListingImagesSchema,
    updateListingSchema,
} from "./listing.validation";

const router = Router();

router.get("/search-listings", listingController.searchPublishedListings);

router.get(
    "/by-category/:id",
    listingController.getPublishedListingsByCategory
);

router.get(
    "/public/:id",
    listingController.getPublicListingDetails
);

router.post(
    "/",
    authMiddleware,
    validate(createListingSchema),
    listingController.createListing
);

router.get(
    "/me",
    authMiddleware,
    listingController.getMyListings
);

router.get(
    "/:id",
    authMiddleware,
    listingController.getMyListingById
);

router.patch(
    "/:id",
    authMiddleware,
    validate(updateListingSchema),
    listingController.updateMyListing
);

router.put(
    "/:id/images",
    authMiddleware,
    validate(replaceListingImagesSchema),
    listingController.replaceMyListingImages
);

router.post(
    "/:id/publish",
    authMiddleware,
    listingController.publishMyListing
);

router.delete(
    "/:id",
    authMiddleware,
    listingController.deleteMyListing
);


export default router;