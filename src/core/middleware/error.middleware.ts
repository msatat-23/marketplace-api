import { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/app-error";

export const errorMiddleware = (
    error: Error,
    _req: Request,
    res: Response,
    _next: NextFunction
) => {

    console.error("ERROR MIDDLEWARE =>", error);

    if (error instanceof AppError) {

        return res.status(error.statusCode).json({
            success: false,
            message: error.message,
            statusCode: error.statusCode,
        });
    }

    return res.status(500).json({
        success: false,
        message: "Internal server error",
        statusCode: 500,
    });
};