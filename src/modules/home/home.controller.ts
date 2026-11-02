import { NextFunction, Request, Response } from "express";
import { AppError } from "../../core/errors/app-error";
import * as homeService from "./home.service";
import {
    categoryIdParamSchema,
    homeFeedQuerySchema,
    homeSectionListingsQuerySchema,
} from "./home.validation";

export const getHomeFeed = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedQuery = homeFeedQuerySchema.safeParse(req.query);

        if (!parsedQuery.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await homeService.getHomeFeed(parsedQuery.data);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getHomeSectionListings = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedParams = categoryIdParamSchema.safeParse(req.params);
        const parsedQuery = homeSectionListingsQuerySchema.safeParse(req.query);

        await new Promise((resolve) => { setTimeout(resolve, 8000) });

        if (!parsedParams.success || !parsedQuery.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await homeService.getHomeSectionListings(
            parsedParams.data.categoryId,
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