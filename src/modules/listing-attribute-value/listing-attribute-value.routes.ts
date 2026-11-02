import { Router } from "express";
import { authMiddleware } from "../../core/middleware/auth.middleware";
import { validate } from "../../core/middleware/validate.middleware";
import * as controller from "./listing-attribute-value.controller";
import {
    bulkUpsertListingAttributeValuesSchema,
    upsertListingAttributeValueSchema,
} from "./listing-attribute-value.validation";

const router = Router();

router.get("/listings/:listingId/attribute-values", controller.listListingAttributeValues);

router.put(
    "/listings/:listingId/attribute-values",
    authMiddleware,
    validate(upsertListingAttributeValueSchema),
    controller.upsertListingAttributeValue
);

router.put(
    "/listings/:listingId/attribute-values/bulk",
    authMiddleware,
    validate(bulkUpsertListingAttributeValuesSchema),
    controller.bulkUpsertListingAttributeValues
);

router.delete(
    "/listing-attribute-values/:id",
    authMiddleware,
    controller.deleteListingAttributeValue
);

export default router;