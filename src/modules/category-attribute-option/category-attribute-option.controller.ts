import { NextFunction, Request, Response } from "express";
import { AppError } from "../../core/errors/app-error";
import * as service from "./category-attribute-option.service";
import {
    attributeIdParamSchema,
    categoryAttributeOptionIdParamSchema,
    listCategoryAttributeOptionsQuerySchema,
} from "./category-attribute-option.validation";

export const listOptions = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedParams = attributeIdParamSchema.safeParse(req.params);
        const parsedQuery = listCategoryAttributeOptionsQuerySchema.safeParse(req.query);

        if (!parsedParams.success || !parsedQuery.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const data = await service.listOptions({
            attributeId: parsedParams.data.attributeId,
            ...parsedQuery.data,
        });

        return res.status(200).json({
            success: true,
            data,
        });
    } catch (error) {
        next(error);
    }
};

export const getOptionsSummary = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsed = attributeIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const data = await service.getOptionsSummary(parsed.data.attributeId);

        return res.status(200).json({
            success: true,
            data,
        });
    } catch (error) {
        next(error);
    }
};

export const createOption = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsed = attributeIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const data = await service.createOption(parsed.data.attributeId, req.body);

        return res.status(201).json({
            success: true,
            message: "Attribute option created successfully",
            data,
        });
    } catch (error) {
        next(error);
    }
};

export const updateOption = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsed = categoryAttributeOptionIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const data = await service.updateOption(parsed.data.id, req.body);

        return res.status(200).json({
            success: true,
            message: "Attribute option updated successfully",
            data,
        });
    } catch (error) {
        next(error);
    }
};

export const deleteOption = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsed = categoryAttributeOptionIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const data = await service.deleteOption(parsed.data.id);

        return res.status(200).json({
            success: true,
            message: "Attribute option deleted successfully",
            data,
        });
    } catch (error) {
        next(error);
    }
};