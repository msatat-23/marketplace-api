import { NextFunction, Request, Response } from "express";
import { AppError } from "../../core/errors/app-error";
import * as adminUserService from "./dashboard-users.service";
import {
    adminUserIdParamSchema,
    listAdminUsersQuerySchema,
} from "./dashboard-users.validation";
import {
    UpdateUserRoleInput,
    UpdateUserStatusInput,
} from "./dashboard-users.types";

export const listUsers = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedQuery = listAdminUsersQuerySchema.safeParse(req.query);

        if (!parsedQuery.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await adminUserService.listUsers(parsedQuery.data);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getUsersSummary = async (
    _req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const result = await adminUserService.getUsersSummary();

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getUserById = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const parsedParams = adminUserIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await adminUserService.getUserById(parsedParams.data.id);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const updateUserStatus = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const parsedParams = adminUserIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await adminUserService.updateUserStatus(
            parsedParams.data.id,
            req.body as UpdateUserStatusInput,
            {
                id: req.user.id,
                role: req.user.role,
            }
        );

        return res.status(200).json({
            success: true,
            message: "User status updated successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const updateUserRole = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const parsedParams = adminUserIdParamSchema.safeParse(req.params);

        if (!parsedParams.success) {
            throw new AppError("The inputs are invalid", 400);
        }

        const result = await adminUserService.updateUserRole(
            parsedParams.data.id,
            req.body as UpdateUserRoleInput,
            {
                id: req.user.id,
                role: req.user.role,
            }
        );

        return res.status(200).json({
            success: true,
            message: "User role updated successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};