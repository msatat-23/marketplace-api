import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../core/errors/app-error';
import { storeService } from './store.service';
import {
    listStoresQuerySchema,
    storeIdParamSchema,
} from './store.validation';

export class StoreController {
    listStores = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const query = listStoresQuerySchema.parse(req.query);
            const data = await storeService.listStores({
                cityId: query.cityId ?? null,
                limit: query.limit,
                cursor: query.cursor ?? null,
            });

            return res.status(200).json({ success: true, data });
        } catch (error) {
            return next(error);
        }
    };

    getHomeStores = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const query = listStoresQuerySchema.parse(req.query);
            const data = await storeService.getHomeStores({
                cityId: query.cityId ?? null,
                limit: query.limit,
                cursor: query.cursor ?? null,
            });

            return res.status(200).json({ success: true, data });
        } catch (error) {
            return next(error);
        }
    };

    getStoreById = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { storeId } = storeIdParamSchema.parse(req.params);
            const store = await storeService.getStoreById(storeId);

            if (!store) {
                throw new AppError('STORE_NOT_FOUND', 404);
            }

            return res.status(200).json({ success: true, data: store });
        } catch (error) {
            return next(error);
        }
    };
}

export const storeController = new StoreController();