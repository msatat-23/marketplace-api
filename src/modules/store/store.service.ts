import { AppError } from "../../core/errors/app-error";
import * as storeRepository from "./store.repository";
import { UpdateStoreInput } from "./store.types";

export const getMyStores = async (userId: string) => {
    return storeRepository.findStoresByUserId(userId);
};

export const getMyStoreById = async (userId: string, storeId: string) => {
    const store = await storeRepository.findUserStoreById(storeId, userId);

    if (!store) {
        throw new AppError("Store not found", 404);
    }

    return store;
};

export const updateMyStore = async (
    userId: string,
    storeId: string,
    payload: UpdateStoreInput
) => {
    const store = await storeRepository.findUserStoreById(storeId, userId);

    if (!store) {
        throw new AppError("Store not found", 404);
    }

    return storeRepository.updateStore(storeId, payload);
};

export const deleteMyStore = async (
    userId: string,
    storeId: string
) => {

    const store = await storeRepository.findUserStoreById(storeId, userId);

    if (!store) {
        throw new AppError("Store not found", 404);
    }

    return storeRepository.deleteStore(storeId);
};