import { Router } from "express";
import { authMiddleware } from "../../core/middleware/auth.middleware";
import * as followController from "./follow.controller";

const router = Router();

router.post(
    "/stores/:storeId/follow",
    authMiddleware,
    followController.followStore
);

router.delete(
    "/stores/:storeId/follow",
    authMiddleware,
    followController.unfollowStore
);

router.get(
    "/me/follows",
    authMiddleware,
    followController.getMyFollows
);

router.get(
    "/stores/:storeId/followers/stats",
    followController.getStoreFollowersStats
);

router.get(
    "/stores/:storeId/followers",
    followController.getStoreFollowers
);

export default router;