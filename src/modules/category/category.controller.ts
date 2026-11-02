import { NextFunction, Request, Response } from "express";
import { AppError } from "../../core/errors/app-error";
import * as categoryService from "./category.service";
import { categoryIdParamSchema } from "./category.validation";
import {
    CreateCategoryInput,
    UpdateCategoryInput,
} from "./category.types";

export const listTopCategories = async (
    _req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const result = await categoryService.listTopCategories();

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const listRootCategories = async (
    _req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const result = await categoryService.listRootCategories();

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const listCategoryChildren = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedParams = categoryIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await categoryService.listCategoryChildren(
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

export const getCategoryTreeNodeById = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedParams = categoryIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await categoryService.getCategoryTreeNodeById(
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

export const getCategoryById = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedParams = categoryIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await categoryService.getCategoryById(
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

export const createCategory = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const result = await categoryService.createCategory(
            req.body as CreateCategoryInput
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
        const parsedParams = categoryIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await categoryService.updateCategory(
            parsedParams.data.id,
            req.body as UpdateCategoryInput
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

export const deleteCategory = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedParams = categoryIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await categoryService.deleteCategory(
            parsedParams.data.id
        );

        return res.status(200).json({
            success: true,
            message: "Category deleted successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};