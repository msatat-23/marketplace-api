import { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/app-error";
import { verifyAccessToken } from "../../lib/jwt";

export const authMiddleware = (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            throw new AppError("Unauthorized", 401);
        }

        const token = authHeader.split(" ")[1];
        const payload = verifyAccessToken(token);

        req.user = {
            id: payload.userId,
            role: payload.role,
        };

        next();
    } catch (error) {
        next(new AppError("Unauthorized", 401));
    }
};