import { Router } from "express";
import * as listingViewController from "./listing-view.controller";
import { authMiddleware } from "../../core/middleware/auth.middleware";

const router = Router();

router.post(
    "/listings/:listingId/views",
    (req, _res, next) => {
        // auth optional
        next();
    },
    listingViewController.createListingView
);

router.get(
    "/listings/:listingId/views/stats",
    listingViewController.getListingViewsStats
);

router.get(
    "/listings/:listingId/views",
    authMiddleware,
    listingViewController.getListingViews
);

export default router;