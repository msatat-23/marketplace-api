import { NextFunction, Request, Response } from "express";
import { AppError } from "../../core/errors/app-error";
import * as adminListingManagementService from "./admin-listing-management.service";
import {
    adminListingIdParamSchema,
    listAdminListingsQuerySchema,
    summaryListingsAdminQuerySchema,
} from "./admin-listing-management.validation";
import {
    ApproveListingInput,
    RejectListingInput,
} from "./admin-listing-management.types";

export const listListings = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedQuery = listAdminListingsQuerySchema.safeParse(req.query);

        if (!parsedQuery.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await adminListingManagementService.listListings(
            parsedQuery.data
        );

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getListingsSummary = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {

        const parsedQuery = summaryListingsAdminQuerySchema.safeParse(req.query);

        if (!parsedQuery.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await adminListingManagementService.getListingsSummary(parsedQuery.data);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getListingById = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedParams = adminListingIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await adminListingManagementService.getListingById(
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

export const approveListing = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const parsedParams = adminListingIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await adminListingManagementService.approveListing(
            parsedParams.data.id,
            req.user.id,
            req.body as ApproveListingInput
        );

        return res.status(200).json({
            success: true,
            message: "Listing approved successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const rejectListing = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const parsedParams = adminListingIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await adminListingManagementService.rejectListing(
            parsedParams.data.id,
            req.user.id,
            req.body as RejectListingInput
        );

        return res.status(200).json({
            success: true,
            message: "Listing rejected successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};