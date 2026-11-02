import { NextFunction, Request, Response } from "express";
import { AppError } from "../../core/errors/app-error";
import * as notificationService from "./notification.service";
import { notificationIdParamSchema } from "./notification.validation";

export const getMyNotifications = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const result = await notificationService.getMyNotifications(req.user.id);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getMyUnreadNotificationsCount = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const result = await notificationService.getMyUnreadNotificationsCount(req.user.id);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const markMyNotificationAsRead = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const parsed = notificationIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await notificationService.markMyNotificationAsRead(
            req.user.id,
            parsed.data.id
        );

        return res.status(200).json({
            success: true,
            message: "Notification marked as read successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const markAllMyNotificationsAsRead = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const result = await notificationService.markAllMyNotificationsAsRead(req.user.id);

        return res.status(200).json({
            success: true,
            message: "All notifications marked as read successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};