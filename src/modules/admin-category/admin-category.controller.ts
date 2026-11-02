import { NextFunction, Request, Response } from "express";
import { AppError } from "../../core/errors/app-error";
import * as adminCategoryService from "./admin-category.service";
import {
    adminCategoryIdParamSchema,
    listAdminCategoriesQuerySchema,
    searchCategoriesOptionsQuerySchema,
} from "./admin-category.validation";
import type {
    CreateAdminCategoryInput,
    ToggleAdminCategoryActiveInput,
    UpdateAdminCategoryInput,
} from "./admin-category.types";

export const listCategories = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedQuery = listAdminCategoriesQuerySchema.safeParse(req.query);

        if (!parsedQuery.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await adminCategoryService.listCategories(parsedQuery.data);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getCategoriesSummary = async (
    _req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const result = await adminCategoryService.getCategoriesSummary();

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getCategoryById = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedParams = adminCategoryIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await adminCategoryService.getCategoryById(parsedParams.data.id);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const createCategory = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const result = await adminCategoryService.createCategory(
            req.body as CreateAdminCategoryInput
        );

        return res.status(201).json({
            success: true,
            message: "Category created successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const updateCategory = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedParams = adminCategoryIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await adminCategoryService.updateCategory(
            parsedParams.data.id,
            req.body as UpdateAdminCategoryInput
        );

        return res.status(200).json({
            success: true,
            message: "Category updated successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const toggleCategoryActive = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedParams = adminCategoryIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await adminCategoryService.toggleCategoryActive(
            parsedParams.data.id,
            req.body as ToggleAdminCategoryActiveInput
        );

        return res.status(200).json({
            success: true,
            message: "Category active state updated successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const searchCategoryOptions = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedQuery = searchCategoriesOptionsQuerySchema.safeParse(req.query);

        if (!parsedQuery.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await adminCategoryService.searchCategoriesOptions(parsedQuery.data);

        return res.status(200).json({
            success: true,
            data: {
                items: result,
            },
        });
    } catch (error) {
        next(error);
    }
};