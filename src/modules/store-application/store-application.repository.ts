import { prisma } from "../../lib/prisma";
import { StoreApplicationStatus } from "../../generated/prisma/client";
import {
    CreateStoreApplicationInput,
    UpdateStoreApplicationInput,
} from "./store-application.types";

export const createStoreApplication = async (
    userId: string,
    payload: CreateStoreApplicationInput
) => {
    return prisma.storeApplication.create({
        data: {
            userId,
            cityId: payload.cityId,
            name: payload.name,
            storeType: payload.storeType,
            description: payload.description,
            cardImageUrl: payload.cardImageUrl,
            email: payload.email,
            status: StoreApplicationStatus.DRAFT,
        },
    });
};

export const findStoreApplicationsByUserId = async (userId: string) => {
    return prisma.storeApplication.findMany({
        where: { userId },
        orderBy: {
            createdAt: "desc",
        },
        include: {
            city: true,
        },
    });
};

export const findUserStoreApplicationById = async (
    id: string,
    userId: string
) => {
    return prisma.storeApplication.findFirst({
        where: {
            id,
            userId,
        },
        include: {
            city: true,
        },
    });
};

export const findOpenStoreApplicationByUserId = async (userId: string) => {
    return prisma.storeApplication.findFirst({
        where: {
            userId,
            status: {
                in: [
                    StoreApplicationStatus.DRAFT,
                    StoreApplicationStatus.PENDING,
                    StoreApplicationStatus.NEEDS_CHANGES,
                ],
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });
};

export const updateStoreApplication = async (
    id: string,
    payload: UpdateStoreApplicationInput
) => {
    return prisma.storeApplication.update({
        where: { id },
        data: payload,
    });
};

export const submitStoreApplication = async (id: string) => {
    return prisma.storeApplication.update({
        where: { id },
        data: {
            status: StoreApplicationStatus.PENDING,
            submittedAt: new Date(),
        },
    });
};