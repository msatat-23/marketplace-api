import { NextFunction, Request, Response } from "express";
import * as dashboardHomeService from "./dashboard-home.service";


export const getDashboardHome = async (
    _req: Request,
    res: Response,
    next: NextFunction
) => {
    try {

        // await new Promise((resolve) => setTimeout(resolve, 2000));

        const result = await dashboardHomeService.getDashboardHome();

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};