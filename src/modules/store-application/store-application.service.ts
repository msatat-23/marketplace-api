import { AppError } from "../../core/errors/app-error";
import { StoreApplicationStatus } from "../../generated/prisma/client";
import * as storeApplicationRepository from "./store-application.repository";
import {
    CreateStoreApplicationInput,
    UpdateStoreApplicationInput,
} from "./store-application.types";
import * as notificationService from "../notification/notification.service";


export const createStoreApplication = async (
    userId: string,
    payload: CreateStoreApplicationInput
) => {
    const openApplication =
        await storeApplicationRepository.findOpenStoreApplicationByUserId(userId);

    if (openApplication) {
        throw new AppError("You already have an open store application", 409);
    }

    return storeApplicationRepository.createStoreApplication(userId, payload);
};

export const getMyStoreApplications = async (userId: string) => {
    return storeApplicationRepository.findStoreApplicationsByUserId(userId);
};

export const getMyStoreApplicationById = async (
    userId: string,
    applicationId: string
) => {
    const application =
        await storeApplicationRepository.findUserStoreApplicationById(
            applicationId,
            userId
        );

    if (!application) {
        throw new AppError("Store application not found", 404);
    }

    return application;
};

export const updateMyStoreApplication = async (
    userId: string,
    applicationId: string,
    payload: UpdateStoreApplicationInput
) => {
    const application =
        await storeApplicationRepository.findUserStoreApplicationById(
            applicationId,
            userId
        );

    if (!application) {
        throw new AppError("Store application not found", 404);
    }

    if (
        application.status !== StoreApplicationStatus.DRAFT &&
        application.status !== StoreApplicationStatus.NEEDS_CHANGES
    ) {
        throw new AppError("You cannot update this store application", 400);
    }

    return storeApplicationRepository.updateStoreApplication(applicationId, payload);
};

export const submitMyStoreApplication = async (
    userId: string,
    applicationId: string
) => {
    const application =
        await storeApplicationRepository.findUserStoreApplicationById(
            applicationId,
            userId
        );

    if (!application) {
        throw new AppError("Store application not found", 404);
    }

    if (
        application.status !== StoreApplicationStatus.DRAFT &&
        application.status !== StoreApplicationStatus.NEEDS_CHANGES
    ) {
        throw new AppError("You cannot submit this store application", 400);
    }

    await notificationService.createSystemNotification({
        userId,
        type: "STORE_APPLICATION_SUBMITTED",
        title: "تم إرسال طلب المتجر",
        description: "تم إرسال طلب المتجر الخاص بك وهو الآن قيد المراجعة.",
        data: {
            storeApplicationId: applicationId,
        },
    });

    return storeApplicationRepository.submitStoreApplication(applicationId);
};