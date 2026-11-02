import { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/app-error";

export const adminMiddleware = (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    if (!req.user) {
        return next(new AppError("Unauthorized", 401));
    }
    console.log(req.user)
    if (req.user.role !== "ADMIN" && req.user.role !== "SUPERADMIN") {
        return next(new AppError("Forbidden", 403));
    }

    next();
};