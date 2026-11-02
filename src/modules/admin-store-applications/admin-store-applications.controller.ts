import { NextFunction, Request, Response } from "express";
import { AppError } from "../../core/errors/app-error";
import { StoreApplicationStatus } from "../../generated/prisma/client";
import * as adminStoreService from "./admin-store-applications.service";
import { storeApplicationIdParamSchema } from "./admin-store-applications.validation";
import {
    AdminStoreApplicationListFilters,
    RejectStoreApplicationInput,
    RequestStoreApplicationChangesInput,
} from "./admin-store-applications.types";

export const listStoreApplications = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const filters: AdminStoreApplicationListFilters = {};

        if (
            typeof req.query.status === "string" &&
            Object.values(StoreApplicationStatus).includes(
                req.query.status as StoreApplicationStatus
            )
        ) {
            filters.status = req.query.status as StoreApplicationStatus;
        }

        if (typeof req.query.userId === "string") {
            filters.userId = req.query.userId;
        }

        if (typeof req.query.search === "string" && req.query.search.trim()) {
            filters.search = req.query.search.trim();
        }

        if (typeof req.query.cityId === "string" && req.query.cityId.trim()) {
            filters.cityId = req.query.cityId.trim();
        }

        if (typeof req.query.page === "string") {
            const parsedPage = Number(req.query.page);

            if (!Number.isNaN(parsedPage) && parsedPage > 0) {
                filters.page = parsedPage;
            }
        }

        if (typeof req.query.limit === "string") {
            const parsedLimit = Number(req.query.limit);

            if (!Number.isNaN(parsedLimit) && parsedLimit > 0) {
                filters.limit = parsedLimit;
            }
        }

        if (
            typeof req.query.sortBy === "string" &&
            ["createdAt", "submittedAt", "reviewedAt", "status"].includes(
                req.query.sortBy
            )
        ) {
            filters.sortBy = req.query.sortBy as
                | "createdAt"
                | "submittedAt"
                | "reviewedAt"
                | "status";
        }

        if (
            typeof req.query.sortOrder === "string" &&
            ["asc", "desc"].includes(req.query.sortOrder)
        ) {
            filters.sortOrder = req.query.sortOrder as "asc" | "desc";
        }

        const result = await adminStoreService.listStoreApplications(filters);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getStoreApplicationsSummary = async (
    _req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const result = await adminStoreService.getStoreApplicationsSummary();

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getStoreApplicationById = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedParams = storeApplicationIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await adminStoreService.getStoreApplicationById(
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

export const approveStoreApplication = async (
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

        const result = await adminStoreService.approveStoreApplication(
            parsedParams.data.id,
            req.user.id
        );

        return res.status(200).json({
            success: true,
            message: "Store application approved successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const rejectStoreApplication = async (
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

        const result = await adminStoreService.rejectStoreApplication(
            parsedParams.data.id,
            req.user.id,
            req.body as RejectStoreApplicationInput
        );

        return res.status(200).json({
            success: true,
            message: "Store application rejected successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const requestStoreApplicationChanges = async (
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

        const result = await adminStoreService.requestStoreApplicationChanges(
            parsedParams.data.id,
            req.user.id,
            req.body as RequestStoreApplicationChangesInput
        );

        return res.status(200).json({
            success: true,
            message: "Store application marked as needs changes successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};