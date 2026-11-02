import { AppError } from "../../core/errors/app-error";
import * as repository from "./follow.repository";

export const followStore = async (userId: string, storeId: string) => {
    const user = await repository.findUserById(userId);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    const store = await repository.findStoreById(storeId);

    if (!store) {
        throw new AppError("Store not found", 404);
    }

    const existingFollow = await repository.findFollow(userId, storeId);

    if (existingFollow) {
        throw new AppError("You already follow this store", 409);
    }

    return repository.createFollow(userId, storeId);
};

export const unfollowStore = async (userId: string, storeId: string) => {
    const follow = await repository.findFollow(userId, storeId);

    if (!follow) {
        throw new AppError("Follow not found", 404);
    }

    return repository.deleteFollow(follow.id);
};

export const getMyFollows = async (userId: string) => {
    const user = await repository.findUserById(userId);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    return repository.listUserFollows(userId);
};

export const getStoreFollowersStats = async (storeId: string) => {
    const store = await repository.findStoreById(storeId);

    if (!store) {
        throw new AppError("Store not found", 404);
    }

    const followersCount = await repository.countStoreFollowers(storeId);

    return {
        storeId,
        followersCount,
    };
};

export const getStoreFollowers = async (storeId: string) => {
    const store = await repository.findStoreById(storeId);

    if (!store) {
        throw new AppError("Store not found", 404);
    }

    return repository.listStoreFollowers(storeId);
};