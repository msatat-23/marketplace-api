import type { Request, Response, NextFunction } from "express";
import {
    searchCitiesQuerySchema,
    searchGovernoratesQuerySchema,
    searchRegionsQuerySchema,
} from "./locations.validation";
import {
    searchCitiesService,
    searchGovernoratesService,
    searchRegionsService,
} from "./locations.service";

export const searchGovernoratesController = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const query = searchGovernoratesQuerySchema.parse(req.query);

        const data = await searchGovernoratesService({
            q: query.q,
            limit: query.limit,
        });

        return res.status(200).json(data);
    } catch (error) {
        next(error);
    }
};

export const searchCitiesController = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const query = searchCitiesQuerySchema.parse(req.query);

        const data = await searchCitiesService({
            q: query.q,
            limit: query.limit,
            governorateId: query.governorateId,
        });

        return res.status(200).json(data);
    } catch (error) {
        next(error);
    }
};

export const searchRegionsController = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const query = searchRegionsQuerySchema.parse(req.query);

        const data = await searchRegionsService({
            q: query.q,
            limit: query.limit,
            cityId: query.cityId,
        });

        return res.status(200).json(data);
    } catch (error) {
        next(error);
    }
};