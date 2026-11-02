
import { NextFunction, Request, Response } from "express";
import * as superAdminManagementService from "./super-admin-management.service";

export const createAdmin = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const result = await superAdminManagementService.createAdmin(req.body);

        return res.status(201).json({
            success: true,
            message: "Admin created successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};