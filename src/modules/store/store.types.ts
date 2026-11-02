import { Store } from "../../generated/prisma/client";

export type UpdateStoreInput = {
    cityId?: string;
    name?: string;
    storeType?: string;
    description?: string;
    cardImageUrl?: string;
    logoUrl?: string;
    coverUrl?: string;
    phone?: string;
    whatsapp?: string;
    email?: string;
    address?: string;
};

export type StoreEntity = Store;