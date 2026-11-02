import { Prisma, StoreStatus } from '../../generated/prisma/client';
import { prisma } from '../../lib/prisma';
import { decodeCursor } from '../../shared/utils/cursor';
import { ListStoresQuery } from './store.types';

const storeListSelect = {
    id: true,
    name: true,
    storeType: true,
    description: true,
    cardImageUrl: true,
    logoUrl: true,
    coverUrl: true,
    isVerified: true,
    createdAt: true,
    city: {
        select: {
            id: true,
            name: true,
        },
    },
    _count: {
        select: {
            listings: true,
            follows: true,
        },
    },
} satisfies Prisma.StoreSelect;

export type StoreListRecord = Prisma.StoreGetPayload<{
    select: typeof storeListSelect;
}>;

export class StoreRepository {
    async countActiveStores(cityId?: string | null) {
        return prisma.store.count({
            where: this.buildWhere(cityId),
        });
    }

    async findActiveStores(params: ListStoresQuery): Promise<StoreListRecord[]> {
        const where = this.buildWhere(params.cityId, params.cursor);

        return prisma.store.findMany({
            where,
            take: params.limit + 1,
            orderBy: [
                { isVerified: 'desc' },
                { createdAt: 'desc' },
                { id: 'desc' },
            ],
            select: storeListSelect,
        });
    }

    async findActiveStoreById(storeId: string) {
        return prisma.store.findFirst({
            where: {
                id: storeId,
                status: StoreStatus.ACTIVE,
            },
            select: storeListSelect,
        });
    }

    private buildWhere(
        cityId?: string | null,
        cursor?: string | null
    ): Prisma.StoreWhereInput {
        const where: Prisma.StoreWhereInput = {
            status: StoreStatus.ACTIVE,
        };

        if (cityId) {
            where.cityId = cityId;
        }

        if (cursor) {
            const decoded = decodeCursor(cursor);

            where.OR = [
                { createdAt: { lt: new Date(decoded.createdAt) } },
                {
                    createdAt: new Date(decoded.createdAt),
                    id: { lt: decoded.id },
                },
            ];
        }

        return where;
    }
}

export const storeRepository = new StoreRepository();