import { NextFunction, Request, Response } from "express";
import { AppError } from "../../core/errors/app-error";
import * as storeService from "./store.service";
import { storeIdParamSchema } from "./store.validation";
import { UpdateStoreInput } from "./store.types";

export const getMyStores = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const result = await storeService.getMyStores(req.user.id);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getMyStoreById = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const parsedParams = storeIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await storeService.getMyStoreById(
            req.user.id,
            parsedParams.data.id
        );

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const updateMyStore = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const parsedParams = storeIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await storeService.updateMyStore(
            req.user.id,
            parsedParams.data.id,
            req.body as UpdateStoreInput
        );

        return res.status(200).json({
            success: true,
            message: "Store updated successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};


export const deleteMyStore = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const parsedParams = storeIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await storeService.deleteMyStore(
            req.user.id,
            parsedParams.data.id
        );

        return res.status(200).json({
            success: true,
            message: "Store deleted successfully",
            data: result,
        });

    } catch (error) {
        next(error);
    };
};