import { NextFunction, Request, Response } from "express";
import { AppError } from "../../core/errors/app-error";
import * as storeApplicationService from "./store-application.service";
import { storeApplicationIdParamSchema } from "./store-application.validation";
import {
    CreateStoreApplicationInput,
    UpdateStoreApplicationInput,
} from "./store-application.types";

export const createStoreApplication = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const result = await storeApplicationService.createStoreApplication(
            req.user.id,
            req.body as CreateStoreApplicationInput
        );

        return res.status(201).json({
            success: true,
            message: "Store application created successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getMyStoreApplications = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const result = await storeApplicationService.getMyStoreApplications(
            req.user.id
        );

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getMyStoreApplicationById = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const parsedParams = storeApplicationIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await storeApplicationService.getMyStoreApplicationById(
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

export const updateMyStoreApplication = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const parsedParams = storeApplicationIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await storeApplicationService.updateMyStoreApplication(
            req.user.id,
            parsedParams.data.id,
            req.body as UpdateStoreApplicationInput
        );

        return res.status(200).json({
            success: true,
            message: "Store application updated successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const submitMyStoreApplication = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const parsedParams = storeApplicationIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await storeApplicationService.submitMyStoreApplication(
            req.user.id,
            parsedParams.data.id
        );

        return res.status(200).json({
            success: true,
            message: "Store application submitted successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};