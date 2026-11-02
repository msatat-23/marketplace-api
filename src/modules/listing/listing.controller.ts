import { NextFunction, Request, Response } from "express";
import { AppError } from "../../core/errors/app-error";
import * as listingService from "./listing.service";
import {
    getPublishedListingsByCategoryQuerySchema,
    listingIdParamSchema,
    searchPublishedListingsQuerySchema,
} from "./listing.validation";

export const createListing = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const result = await listingService.createListing(req.user.id, req.body);

        return res.status(201).json({
            success: true,
            message: "Listing created successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getMyListings = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const result = await listingService.getMyListings(req.user.id);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getMyListingById = async (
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

        const result = await listingService.getMyListingById(
            req.user.id,
            parsed.data.id
        );

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const updateMyListing = async (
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

        const result = await listingService.updateMyListing(
            req.user.id,
            parsed.data.id,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Listing updated successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const replaceMyListingImages = async (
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

        const result = await listingService.replaceMyListingImages(
            req.user.id,
            parsed.data.id,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Listing images replaced successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const deleteMyListing = async (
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

        const result = await listingService.deleteMyListing(
            req.user.id,
            parsed.data.id
        );

        return res.status(200).json({
            success: true,
            message: "Listing deleted successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const publishMyListing = async (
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

        const result = await listingService.publishMyListing(
            req.user.id,
            parsed.data.id
        );

        return res.status(200).json({
            success: true,
            message: "Listing published successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getPublishedListingsByCategory = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedParams = listingIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const parsedQuery = getPublishedListingsByCategoryQuerySchema.safeParse(
            req.query
        );

        if (!parsedQuery.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await listingService.getPublishedListingsByCategory(
            parsedParams.data.id,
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

export const getPublicListingDetails = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsed = listingIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await listingService.getPublicListingDetails(
            parsed.data.id
        );

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const searchPublishedListings = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedQuery = searchPublishedListingsQuerySchema.safeParse(
            req.query
        );

        if (!parsedQuery.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await listingService.searchPublishedListings(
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