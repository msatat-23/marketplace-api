import { NextFunction, Request, Response } from "express";
import { AppError } from "../../core/errors/app-error";
import * as listingImageService from "./listing-image.service";
import {
    listingIdParamSchema,
    listingImageIdParamSchema,
} from "./listing-image.validation";

export const listListingImages = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsed = listingIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await listingImageService.listListingImages(parsed.data.listingId);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const createListingImage = async (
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

        const result = await listingImageService.createListingImage(
            req.user.id,
            parsed.data.listingId,
            req.body
        );

        return res.status(201).json({
            success: true,
            message: "Listing image created successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const createManyListingImages = async (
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

        const result = await listingImageService.createManyListingImages(
            req.user.id,
            parsed.data.listingId,
            req.body
        );

        return res.status(201).json({
            success: true,
            message: "Listing images created successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const updateListingImage = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const parsed = listingImageIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await listingImageService.updateListingImage(
            req.user.id,
            parsed.data.id,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Listing image updated successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const setListingImageAsCover = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const parsed = listingImageIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await listingImageService.setListingImageAsCover(
            req.user.id,
            parsed.data.id
        );

        return res.status(200).json({
            success: true,
            message: "Listing cover image updated successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const reorderListingImages = async (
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

        const result = await listingImageService.reorderListingImages(
            req.user.id,
            parsed.data.listingId,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Listing images reordered successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const deleteListingImage = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const parsed = listingImageIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await listingImageService.deleteListingImage(
            req.user.id,
            parsed.data.id
        );

        return res.status(200).json({
            success: true,
            message: "Listing image deleted successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};