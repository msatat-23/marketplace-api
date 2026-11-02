import { Prisma, NotificationType } from "../../generated/prisma/client";

export type CreateNotificationInput = {
    userId: string;
    type: NotificationType;
    title: string;
    description: string;
    data?: Prisma.InputJsonValue;
};