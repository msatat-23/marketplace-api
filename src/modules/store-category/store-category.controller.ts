import { NextFunction, Request, Response } from "express";
import { AppError } from "../../core/errors/app-error";
import * as storeCategoryService from "./store-category.service";
import {
    storeIdParamSchema,
    storeCategoryIdParamSchema,
} from "./store-category.validation";
import {
    CreateStoreCategoryInput,
    UpdateStoreCategoryInput,
} from "./store-category.types";

export const listTopStoreCategories = async (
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

        const result = await storeCategoryService.listTopStoreCategories(
            req.user.id,
            parsedParams.data.storeId
        );

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const listPublicTopStoreCategories = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedParams = storeIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await storeCategoryService.listPublicTopStoreCategories(
            parsedParams.data.storeId
        );

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const listStoreCategoryChildren = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const parsedParams = storeCategoryIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await storeCategoryService.listStoreCategoryChildren(
            req.user.id,
            parsedParams.data.storeId,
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

export const listPublicStoreCategoryChildren = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedParams = storeCategoryIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await storeCategoryService.listPublicStoreCategoryChildren(
            parsedParams.data.storeId,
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

export const getStoreCategoryById = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const parsedParams = storeCategoryIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await storeCategoryService.getStoreCategoryById(
            req.user.id,
            parsedParams.data.storeId,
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

export const getPublicStoreCategoryById = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedParams = storeCategoryIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await storeCategoryService.getPublicStoreCategoryById(
            parsedParams.data.storeId,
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

export const createStoreCategory = async (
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

        const result = await storeCategoryService.createStoreCategory(
            req.user.id,
            parsedParams.data.storeId,
            req.body as CreateStoreCategoryInput
        );

        return res.status(201).json({
            success: true,
            message: "Store category created successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const updateStoreCategory = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const parsedParams = storeCategoryIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await storeCategoryService.updateStoreCategory(
            req.user.id,
            parsedParams.data.storeId,
            parsedParams.data.id,
            req.body as UpdateStoreCategoryInput
        );

        return res.status(200).json({
            success: true,
            message: "Store category updated successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const deleteStoreCategory = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const parsedParams = storeCategoryIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await storeCategoryService.deleteStoreCategory(
            req.user.id,
            parsedParams.data.storeId,
            parsedParams.data.id
        );

        return res.status(200).json({
            success: true,
            message: "Store category deleted successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};