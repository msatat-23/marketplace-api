import { NextFunction, Request, Response } from "express";
import { AppError } from "../../core/errors/app-error";
import * as service from "./listing-attribute-value.service";
import {
    listingAttributeValueIdParamSchema,
    listingIdParamSchema,
} from "./listing-attribute-value.validation";

export const listListingAttributeValues = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsed = listingIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const data = await service.listListingAttributeValues(parsed.data.listingId);

        return res.status(200).json({
            success: true,
            data,
        });
    } catch (error) {
        next(error);
    }
};

export const upsertListingAttributeValue = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const parsed = listingIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const data = await service.upsertListingAttributeValue(
            req.user.id,
            parsed.data.listingId,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Listing attribute value saved successfully",
            data,
        });
    } catch (error) {
        next(error);
    }
};

export const bulkUpsertListingAttributeValues = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const parsed = listingIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const data = await service.bulkUpsertListingAttributeValues(
            req.user.id,
            parsed.data.listingId,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Listing attribute values saved successfully",
            data,
        });
    } catch (error) {
        next(error);
    }
};

export const deleteListingAttributeValue = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const parsed = listingAttributeValueIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const data = await service.deleteListingAttributeValue(req.user.id, parsed.data.id);

        return res.status(200).json({
            success: true,
            message: "Listing attribute value deleted successfully",
            data,
        });
    } catch (error) {
        next(error);
    }
};