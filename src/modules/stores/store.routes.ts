import { Router } from 'express';
import { storeController } from './store.controller';

const storesRoutes = Router();

storesRoutes.get('/', storeController.listStores);
storesRoutes.get('/:storeId', storeController.getStoreById);


export { storesRoutes };