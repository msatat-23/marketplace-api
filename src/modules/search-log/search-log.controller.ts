import { NextFunction, Request, Response } from "express";
import { AppError } from "../../core/errors/app-error";
import * as searchLogService from "./search-log.service";
import { searchLogIdParamSchema } from "./search-log.validation";

export const createSearchLog = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const result = await searchLogService.createSearchLog(req.user.id, req.body.text);

        return res.status(201).json({
            success: true,
            message: "Search log saved successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getMySearchLogs = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const result = await searchLogService.getMySearchLogs(req.user.id);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const deleteMySearchLog = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const parsed = searchLogIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await searchLogService.deleteMySearchLog(req.user.id, parsed.data.id);

        return res.status(200).json({
            success: true,
            message: "Search log deleted successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const clearMySearchLogs = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const result = await searchLogService.clearMySearchLogs(req.user.id);

        return res.status(200).json({
            success: true,
            message: "Search logs cleared successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};