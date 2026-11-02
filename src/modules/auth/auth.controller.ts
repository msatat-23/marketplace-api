import { NextFunction, Request, Response } from "express";
import * as authService from "./auth.service";
import { AppError } from "../../core/errors/app-error";


export const register = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const result = await authService.register(req.body);

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const login = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const result = await authService.login(req.body);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const adminLogin = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const result = await authService.login({
            ...req.body,
            requireAdmin: true
        });

        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const me = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {

        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }
        const result = await authService.getMe(req.user.id);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const verifyPhone = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await authService.verifyPhone(req.body);
        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const resendVerificationCode = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const result = await authService.resendVerificationCode(req.body);

        return res.status(200).json({
            success: true,
            ...result,
        });
    } catch (error) {
        next(error);
    }
};

export const refresh = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { refreshToken } = req.body;
        const result = await authService.refreshSession(refreshToken);
        return res.status(200).json(result);
    } catch (error) {
        next(error)
    }
};

export const logout = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { refreshToken } = req.body;
        await authService.logout(refreshToken);
        return res.status(200).json({
            message: "Logged out successfully",
        });
    } catch (error) {
        next(error);
    }
};

export const forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await authService.forgotPassword(req.body);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};
export const adminForgotPassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await authService.forgotPassword({
            ...req.body,
            requireAdmin: true
        });

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const verifyResetCode = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await authService.verifyResetCode(req.body);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const adminVerifyResetCode = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await authService.verifyResetCode({
            ...req.body,
            requireAdmin: true
        });

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const resetPassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await authService.resetPassword(req.body);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const adminResetPassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await authService.resetPassword({
            ...req.body,
            requireAdmin: true
        });

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const changePassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const result = await authService.changePassword(req.user.id, req.body);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};