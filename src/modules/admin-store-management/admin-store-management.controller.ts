import { NextFunction, Request, Response } from "express";
import { AppError } from "../../core/errors/app-error";
import { StoreStatus } from "../../generated/prisma/client";
import * as adminStoreManagementService from "./admin-store-management.service";
import {
    adminStoreIdParamSchema,
    listAdminStoresQuerySchema,
} from "./admin-store-management.validation";
import {
    UpdateStoreStatusInput,
    UpdateStoreVerificationInput,
} from "./admin-store-management.types";

export const listStores = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedQuery = listAdminStoresQuerySchema.safeParse(req.query);

        if (!parsedQuery.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await adminStoreManagementService.listStores(parsedQuery.data);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getStoresSummary = async (
    _req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const result = await adminStoreManagementService.getStoresSummary();

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getStoreById = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedParams = adminStoreIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await adminStoreManagementService.getStoreById(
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

export const updateStoreStatus = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedParams = adminStoreIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await adminStoreManagementService.updateStoreStatus(
            parsedParams.data.id,
            req.body as UpdateStoreStatusInput
        );

        return res.status(200).json({
            success: true,
            message: "Store status updated successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const updateStoreVerification = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedParams = adminStoreIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await adminStoreManagementService.updateStoreVerification(
            parsedParams.data.id,
            req.body as UpdateStoreVerificationInput
        );

        return res.status(200).json({
            success: true,
            message: "Store verification updated successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};