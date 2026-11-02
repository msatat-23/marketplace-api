import { prisma } from "../../lib/prisma";
import { CreateNotificationInput } from "./notification.types";

export const findUserById = async (userId: string) => {
    return prisma.user.findUnique({
        where: { id: userId },
    });
};

export const createNotification = async (payload: CreateNotificationInput) => {
    return prisma.notification.create({
        data: {
            userId: payload.userId,
            type: payload.type,
            title: payload.title,
            description: payload.description,
            data: payload.data
        },
    });
};

export const listUserNotifications = async (userId: string) => {
    return prisma.notification.findMany({
        where: { userId },
        orderBy: [{ createdAt: "desc" }],
    });
};

export const countUnreadNotifications = async (userId: string) => {
    return prisma.notification.count({
        where: {
            userId,
            isRead: false,
        },
    });
};

export const findNotificationById = async (id: string) => {
    return prisma.notification.findUnique({
        where: { id },
    });
};

export const markNotificationAsRead = async (id: string) => {
    return prisma.notification.update({
        where: { id },
        data: {
            isRead: true,
        },
    });
};

export const markAllNotificationsAsRead = async (userId: string) => {
    return prisma.notification.updateMany({
        where: {
            userId,
            isRead: false,
        },
        data: {
            isRead: true,
        },
    });
};