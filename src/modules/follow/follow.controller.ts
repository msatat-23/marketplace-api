import { NextFunction, Request, Response } from "express";
import { AppError } from "../../core/errors/app-error";
import * as followService from "./follow.service";
import { storeIdParamSchema } from "./follow.validation";

export const followStore = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const parsed = storeIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await followService.followStore(req.user.id, parsed.data.storeId);

        return res.status(201).json({
            success: true,
            message: "Store followed successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const unfollowStore = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const parsed = storeIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await followService.unfollowStore(req.user.id, parsed.data.storeId);

        return res.status(200).json({
            success: true,
            message: "Store unfollowed successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getMyFollows = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const result = await followService.getMyFollows(req.user.id);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getStoreFollowersStats = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsed = storeIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await followService.getStoreFollowersStats(parsed.data.storeId);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getStoreFollowers = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsed = storeIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await followService.getStoreFollowers(parsed.data.storeId);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};