import { Router } from "express";
import { authMiddleware } from "../../core/middleware/auth.middleware";
import { validate } from "../../core/middleware/validate.middleware";
import * as searchLogController from "./search-log.controller";
import { createSearchLogSchema } from "./search-log.validation";

const router = Router();

router.post(
    "/me/search-logs",
    authMiddleware,
    validate(createSearchLogSchema),
    searchLogController.createSearchLog
);

router.get(
    "/me/search-logs",
    authMiddleware,
    searchLogController.getMySearchLogs
);

router.delete(
    "/me/search-logs/:id",
    authMiddleware,
    searchLogController.deleteMySearchLog
);

router.delete(
    "/me/search-logs",
    authMiddleware,
    searchLogController.clearMySearchLogs
);

export default router;