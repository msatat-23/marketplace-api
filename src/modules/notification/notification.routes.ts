import { Router } from "express";
import { authMiddleware } from "../../core/middleware/auth.middleware";
import * as notificationController from "./notification.controller";

const router = Router();

router.get(
    "/me/notifications",
    authMiddleware,
    notificationController.getMyNotifications
);

router.get(
    "/me/notifications/unread-count",
    authMiddleware,
    notificationController.getMyUnreadNotificationsCount
);

router.patch(
    "/me/notifications/:id/read",
    authMiddleware,
    notificationController.markMyNotificationAsRead
);

router.patch(
    "/me/notifications/read-all",
    authMiddleware,
    notificationController.markAllMyNotificationsAsRead
);

export default router;