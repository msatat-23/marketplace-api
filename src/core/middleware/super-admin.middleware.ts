import { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/app-error";

export const superAdminMiddleware = (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    if (!req.user) {
        return next(new AppError("Unauthorized", 401));
    }

    if (req.user.role !== "SUPERADMIN") {
        return next(new AppError("Forbidden", 403));
    }

    next();
};