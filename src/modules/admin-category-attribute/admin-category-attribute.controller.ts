import { NextFunction, Request, Response } from "express";
import { AppError } from "../../core/errors/app-error";
import * as adminCategoryAttributeService from "./admin-category-attribute.service";
import {
    adminCategoryAttributeIdParamSchema,
    adminCategoryIdParamSchema,
    listAdminCategoryAttributesQuerySchema,
} from "./admin-category-attribute.validation";
import type {
    CreateAdminCategoryAttributeInput,
    ToggleAdminCategoryAttributeActiveInput,
    UpdateAdminCategoryAttributeInput,
} from "./admin-category-attribute.types";

export const listCategoryAttributes = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedParams = adminCategoryIdParamSchema.safeParse(req.params);
        const parsedQuery = listAdminCategoryAttributesQuerySchema.safeParse(req.query);

        if (!parsedParams.success || !parsedQuery.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await adminCategoryAttributeService.listCategoryAttributes({
            categoryId: parsedParams.data.categoryId,
            ...parsedQuery.data,
        });

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getCategoryAttributesSummary = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedParams = adminCategoryIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result =
            await adminCategoryAttributeService.getCategoryAttributesSummary(
                parsedParams.data.categoryId
            );

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getCategoryAttributeById = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedParams = adminCategoryAttributeIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await adminCategoryAttributeService.getCategoryAttributeById(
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

export const createCategoryAttribute = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const result = await adminCategoryAttributeService.createCategoryAttribute(
            req.body as CreateAdminCategoryAttributeInput
        );

        return res.status(201).json({
            success: true,
            message: "Category attribute created successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const updateCategoryAttribute = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedParams = adminCategoryAttributeIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await adminCategoryAttributeService.updateCategoryAttribute(
            parsedParams.data.id,
            req.body as UpdateAdminCategoryAttributeInput
        );

        return res.status(200).json({
            success: true,
            message: "Category attribute updated successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const toggleCategoryAttributeActive = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedParams = adminCategoryAttributeIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result =
            await adminCategoryAttributeService.toggleCategoryAttributeActive(
                parsedParams.data.id,
                req.body as ToggleAdminCategoryAttributeActiveInput
            );

        return res.status(200).json({
            success: true,
            message: "Category attribute active state updated successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};