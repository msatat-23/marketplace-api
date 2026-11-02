import { NextFunction, Request, Response } from "express";
import { AppError } from "../../core/errors/app-error";
import * as userService from "./user.service";
import {
    RequestPhoneChangeInput,
    UpdateProfileInput,
    VerifyPhoneChangeInput,
} from "./user.types";

export const getMe = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const result = await userService.getMe(req.user.id);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const updateMe = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const result = await userService.updateMe(
            req.user.id,
            req.body as UpdateProfileInput
        );

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const requestPhoneChange = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const result = await userService.requestPhoneChange(
            req.user.id,
            req.body as RequestPhoneChangeInput
        );

        return res.status(200).json({
            success: true,
            ...result,
        });
    } catch (error) {
        next(error);
    }
};

export const resendPhoneChangeCode = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const result = await userService.resendPhoneChangeCode(
            req.user.id,
            req.body
        );

        return res.status(200).json({
            success: true,
            ...result,
        });
    } catch (error) {
        next(error);
    }
};

export const verifyPhoneChange = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const result = await userService.verifyPhoneChange(
            req.user.id,
            req.body as VerifyPhoneChangeInput
        );

        return res.status(200).json({
            success: true,
            message: "Phone number updated successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const deleteMyAccount = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const result = await userService.deleteMyAccount(req.user.id);

        return res.status(200).json({
            success: true,
            ...result,
        });
    } catch (error) {
        next(error);
    }
};