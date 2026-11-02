import { NextFunction, Request, Response } from "express";
import { AppError } from "../../core/errors/app-error";
import * as service from "./listing-form-definition.service";

export const getCategoryFormDefinition = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const categoryId = req.params.id as string;

        if (!categoryId) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await service.getCategoryFormDefinition(categoryId);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};