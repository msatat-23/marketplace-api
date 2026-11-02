import { AppError } from "../../core/errors/app-error";
import { NotificationType } from "../../generated/prisma/client";
import * as repository from "./notification.repository";
import { CreateNotificationInput } from "./notification.types";
import { Prisma } from "../../generated/prisma/client";

export const createNotification = async (payload: CreateNotificationInput) => {
    const user = await repository.findUserById(payload.userId);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    return repository.createNotification(payload);
};

export const createSystemNotification = async (input: {
    userId: string;
    type: NotificationType;
    title: string;
    description: string;
    data?: Prisma.InputJsonValue;
}) => {
    return createNotification({
        userId: input.userId,
        type: input.type,
        title: input.title,
        description: input.description,
        data: input.data,
    });
};

export const getMyNotifications = async (userId: string) => {
    const user = await repository.findUserById(userId);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    return repository.listUserNotifications(userId);
};

export const getMyUnreadNotificationsCount = async (userId: string) => {
    const user = await repository.findUserById(userId);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    const unreadCount = await repository.countUnreadNotifications(userId);

    return {
        unreadCount,
    };
};

export const markMyNotificationAsRead = async (userId: string, id: string) => {
    const notification = await repository.findNotificationById(id);

    if (!notification || notification.userId !== userId) {
        throw new AppError("Notification not found", 404);
    }

    if (notification.isRead) {
        return notification;
    }

    return repository.markNotificationAsRead(id);
};

export const markAllMyNotificationsAsRead = async (userId: string) => {
    const user = await repository.findUserById(userId);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    return repository.markAllNotificationsAsRead(userId);
};