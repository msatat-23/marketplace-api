import { AppError } from "../../core/errors/app-error";
import * as repository from "./search-log.repository";

export const createSearchLog = async (userId: string, text: string) => {
    const user = await repository.findUserById(userId);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    const normalizedText = text.trim();

    if (!normalizedText) {
        throw new AppError("Search text is required", 400);
    }

    const existing = await repository.findSearchLogByUserAndText(userId, normalizedText);

    if (existing) {
        return repository.touchSearchLog(existing.id, normalizedText);
    }

    return repository.createSearchLog(userId, normalizedText);
};

export const getMySearchLogs = async (userId: string) => {
    const user = await repository.findUserById(userId);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    return repository.listUserSearchLogs(userId);
};

export const deleteMySearchLog = async (userId: string, id: string) => {
    const log = await repository.findSearchLogById(id);

    if (!log || log.userId !== userId) {
        throw new AppError("Search log not found", 404);
    }

    return repository.deleteSearchLog(id);
};

export const clearMySearchLogs = async (userId: string) => {
    const user = await repository.findUserById(userId);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    return repository.deleteAllUserSearchLogs(userId);
};