import { Router } from "express";
import * as homeController from "./home.controller";
import { storeController } from "../stores/store.controller";

const router = Router();

router.get("/", homeController.getHomeFeed);
router.get("/sections/:categoryId/listings", homeController.getHomeSectionListings);
router.get('/stores', storeController.getHomeStores);
export default router;