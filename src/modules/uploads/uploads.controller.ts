import { NextFunction, Request, Response } from "express";
import { AppError } from "../../core/errors/app-error";
import * as uploadsService from "./uploads.service";
import { ConfirmUploadInput, SignUploadInput } from "./uploads.types";

export const signUpload = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const result = await uploadsService.createUploadSignature(
            req.user,
            req.body as SignUploadInput
        );

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const confirmUpload = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const result = await uploadsService.confirmUploadedFile(
            req.user,
            req.body as ConfirmUploadInput
        );

        return res.status(200).json({
            success: true,
            message: "Upload confirmed successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export async function deleteCategoryIconController(
    request: Request,
    response: Response,
) {
    const { categoryId } = request.params as {
        categoryId: string;
    };;


    const category =
        await uploadsService.deleteCategoryIconService(categoryId);

    return response.status(200).json({
        message: "Category icon deleted successfully",
        data: category,
    });
}