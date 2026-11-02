import { Router } from "express";
import {
    searchCitiesController,
    searchGovernoratesController,
    searchRegionsController,
} from "./locations.controller";

const router = Router();

router.get("/governorates/search", searchGovernoratesController);
router.get("/cities/search", searchCitiesController);
router.get("/regions/search", searchRegionsController);

export default router;