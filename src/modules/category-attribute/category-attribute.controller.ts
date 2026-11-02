import { NextFunction, Request, Response } from "express";
import { AppError } from "../../core/errors/app-error";
import * as service from "./category-attribute.service";
import * as referenceService from "./category-attribute-reference.service";
import {
    categoryAttributeIdParamSchema,
    categoryIdParamSchema,
    storeCategoryIdParamSchema,
} from "./category-attribute.validation";

export const listCategoryAttributes = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsed = categoryIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const data = await service.listCategoryAttributes(parsed.data.categoryId);

        return res.status(200).json({
            success: true,
            data,
        });
    } catch (error) {
        next(error);
    }
};

export const listStoreCategoryAttributes = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsed = storeCategoryIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const data = await service.listStoreCategoryAttributes(parsed.data.storeCategoryId);

        return res.status(200).json({
            success: true,
            data,
        });
    } catch (error) {
        next(error);
    }
};

export const getAttributeById = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsed = categoryAttributeIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const data = await service.getAttributeById(parsed.data.id);

        return res.status(200).json({
            success: true,
            data,
        });
    } catch (error) {
        next(error);
    }
};

export const getAttributeReferenceOptions = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsed = categoryAttributeIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const dependsOnReferenceId =
            typeof req.query.dependsOnReferenceId === "string"
                ? req.query.dependsOnReferenceId
                : undefined;

        const data = await referenceService.getReferenceOptions(
            parsed.data.id,
            dependsOnReferenceId
        );

        return res.status(200).json({
            success: true,
            data,
        });
    } catch (error) {
        next(error);
    }
};

export const createAttribute = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const data = await service.createAttribute(req.body);

        return res.status(201).json({
            success: true,
            message: "Attribute created successfully",
            data,
        });
    } catch (error) {
        next(error);
    }
};

export const updateAttribute = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsed = categoryAttributeIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const data = await service.updateAttribute(parsed.data.id, req.body);

        return res.status(200).json({
            success: true,
            message: "Attribute updated successfully",
            data,
        });
    } catch (error) {
        next(error);
    }
};

export const deleteAttribute = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsed = categoryAttributeIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const data = await service.deleteAttribute(parsed.data.id);

        return res.status(200).json({
            success: true,
            message: "Attribute deleted successfully",
            data,
        });
    } catch (error) {
        next(error);
    }
};