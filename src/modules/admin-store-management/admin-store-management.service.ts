import { AppError } from "../../core/errors/app-error";
import * as adminStoreManagementRepository from "./admin-store-management.repository";
import {
    AdminStoreListFilters,
    UpdateStoreStatusInput,
    UpdateStoreVerificationInput,
} from "./admin-store-management.types";

export const listStores = async (filters: AdminStoreListFilters = {}) => {
    return adminStoreManagementRepository.listStores(filters);
};

export const getStoresSummary = async () => {
    return adminStoreManagementRepository.getStoresSummary();
};

export const getStoreById = async (id: string) => {
    const store = await adminStoreManagementRepository.findStoreById(id);

    if (!store) {
        throw new AppError("Store not found", 404);
    }

    return store;
};

export const updateStoreStatus = async (
    id: string,
    payload: UpdateStoreStatusInput
) => {
    const store = await adminStoreManagementRepository.findStoreById(id);

    if (!store) {
        throw new AppError("Store not found", 404);
    }

    return adminStoreManagementRepository.updateStoreStatus(id, payload);
};

export const updateStoreVerification = async (
    id: string,
    payload: UpdateStoreVerificationInput
) => {
    const store = await adminStoreManagementRepository.findStoreById(id);

    if (!store) {
        throw new AppError("Store not found", 404);
    }

    return adminStoreManagementRepository.updateStoreVerification(id, payload);
};