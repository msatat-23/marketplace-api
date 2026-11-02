import { AppError } from "../../core/errors/app-error";
import { StoreApplicationStatus } from "../../generated/prisma/client";
import * as adminStoreRepository from "./admin-store-applications.repository";
import {
    AdminStoreApplicationListFilters,
    RejectStoreApplicationInput,
    RequestStoreApplicationChangesInput,
} from "./admin-store-applications.types";
import * as notificationService from "../notification/notification.service";

export const listStoreApplications = async (
    filters: AdminStoreApplicationListFilters = {}
) => {
    return adminStoreRepository.listStoreApplications(filters);
};

export const getStoreApplicationsSummary = async () => {
    return adminStoreRepository.getStoreApplicationsSummary();
};

export const getStoreApplicationById = async (applicationId: string) => {
    const application = await adminStoreRepository.findStoreApplicationById(applicationId);

    if (!application) {
        throw new AppError("Store application not found", 404);
    }

    return application;
};

export const approveStoreApplication = async (
    applicationId: string,
    adminId: string
) => {
    const application = await adminStoreRepository.findStoreApplicationById(applicationId);

    if (!application) {
        throw new AppError("Store application not found", 404);
    }

    if (application.status !== StoreApplicationStatus.PENDING) {
        throw new AppError("Only pending store applications can be approved", 400);
    }

    const result = await adminStoreRepository.approveStoreApplication(
        applicationId,
        adminId
    );

    if (!result) {
        throw new AppError("Store application not found", 404);
    }

    await notificationService.createSystemNotification({
        userId: application.user.id,
        type: "STORE_APPLICATION_APPROVED",
        title: "تمت الموافقة على طلب المتجر",
        description: "تمت الموافقة على طلب المتجر الخاص بك بنجاح.",
        data: {
            storeApplicationId: applicationId,
            storeId: result.store.id,
        },
    });

    await notificationService.createSystemNotification({
        userId: application.user.id,
        type: "STORE_CREATED",
        title: "تم إنشاء المتجر",
        description: "تم إنشاء متجرك بنجاح بعد الموافقة على الطلب.",
        data: {
            storeApplicationId: applicationId,
            storeId: result.store.id,
        },
    });


    return result;
};

export const rejectStoreApplication = async (
    applicationId: string,
    adminId: string,
    payload: RejectStoreApplicationInput
) => {
    const application = await adminStoreRepository.findStoreApplicationById(applicationId);

    if (!application) {
        throw new AppError("Store application not found", 404);
    }

    if (application.status !== StoreApplicationStatus.PENDING) {
        throw new AppError("Only pending store applications can be rejected", 400);
    }

    await notificationService.createSystemNotification({
        userId: application.user.id,
        type: "STORE_APPLICATION_REJECTED",
        title: "تم رفض طلب المتجر",
        description: payload.rejectionReason,
        data: {
            storeApplicationId: applicationId,
        },
    });


    return adminStoreRepository.rejectStoreApplication(
        applicationId,
        adminId,
        payload.rejectionReason,
        payload.adminNotes
    );
};

export const requestStoreApplicationChanges = async (
    applicationId: string,
    adminId: string,
    payload: RequestStoreApplicationChangesInput
) => {
    const application = await adminStoreRepository.findStoreApplicationById(applicationId);

    if (!application) {
        throw new AppError("Store application not found", 404);
    }

    if (application.status !== StoreApplicationStatus.PENDING) {
        throw new AppError(
            "Only pending store applications can be marked as needs changes",
            400
        );
    }

    await notificationService.createSystemNotification({
        userId: application.user.id,
        type: "STORE_APPLICATION_NEEDS_CHANGES",
        title: "طلب المتجر يحتاج تعديلات",
        description: payload.adminNotes,
        data: {
            storeApplicationId: applicationId,
        },
    });

    return adminStoreRepository.requestStoreApplicationChanges(
        applicationId,
        adminId,
        payload.adminNotes
    );
};