import { StoreApplication, StoreApplicationStatus } from "../../generated/prisma/client";

export type CreateStoreApplicationInput = {
    cityId: string;
    name: string;
    storeType: string;
    description: string;
    cardImageUrl: string;
    email: string;
};

export type UpdateStoreApplicationInput = Partial<CreateStoreApplicationInput>;

export type StoreApplicationListFilters = {
    status?: StoreApplicationStatus;
    userId?: string;
    page?: number;
    perPage?: number;
};

export type StoreApplicationEntity = StoreApplication;