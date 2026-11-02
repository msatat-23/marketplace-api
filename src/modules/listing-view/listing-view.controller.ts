import { NextFunction, Request, Response } from "express";
import { AppError } from "../../core/errors/app-error";
import * as listingViewService from "./listing-view.service";
import { listingIdParamSchema } from "./listing-view.validation";

const getRequestIp = (req: Request) => {
    const forwarded = req.headers["x-forwarded-for"];

    if (typeof forwarded === "string" && forwarded.length > 0) {
        return forwarded.split(",")[0].trim();
    }

    if (Array.isArray(forwarded) && forwarded.length > 0) {
        return forwarded[0];
    }

    return req.ip || "";
};

export const createListingView = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsed = listingIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await listingViewService.createListingView({
            listingId: parsed.data.listingId,
            ipAddress: getRequestIp(req),
            userId: req.user?.id,
        });

        return res.status(201).json({
            success: true,
            ...result,
        });
    } catch (error) {
        next(error);
    }
};

export const getListingViewsStats = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsed = listingIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await listingViewService.getListingViewsStats(parsed.data.listingId);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getListingViews = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsed = listingIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await listingViewService.getListingViews(parsed.data.listingId);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};