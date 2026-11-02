import { encodeCursor } from '../../shared/utils/cursor';
import { storeRepository } from './store.repository';
import {
    ListStoresQuery,
    StoreListItemDto,
    StoreListResponseDto,
} from './store.types';

export class StoreService {
    async listStores(query: ListStoresQuery): Promise<StoreListResponseDto> {
        const [totalItems, records] = await Promise.all([
            storeRepository.countActiveStores(query.cityId),
            storeRepository.findActiveStores(query),
        ]);

        const hasMore = records.length > query.limit;
        const pageItems = hasMore ? records.slice(0, query.limit) : records;

        const items = pageItems.map((store) => this.toDto(store));

        const lastItem = pageItems[pageItems.length - 1];

        return {
            items,
            totalItems,
            pagination: {
                limit: query.limit,
                hasMore,
                nextCursor:
                    hasMore && lastItem
                        ? encodeCursor({
                            createdAt: lastItem.createdAt.toISOString(),
                            id: lastItem.id,
                        })
                        : null,
            },
        };
    }

    async getStoreById(storeId: string) {
        const store = await storeRepository.findActiveStoreById(storeId);

        if (!store) {
            return null;
        }

        return this.toDto(store);
    }

    async getHomeStores(query: ListStoresQuery): Promise<StoreListResponseDto> {
        return this.listStores(query);
    }

    private toDto(
        store: Awaited<ReturnType<typeof storeRepository.findActiveStores>>[number]
    ): Omit<StoreListItemDto, 'createdAt'> {
        return {
            id: store.id,
            name: store.name,
            storeType: store.storeType,
            description: store.description,
            cardImageUrl: store.cardImageUrl,
            logoUrl: store.logoUrl,
            coverUrl: store.coverUrl,
            isVerified: store.isVerified,
            city: store.city,
            listingsCount: store._count.listings,
            followersCount: store._count.follows,
        };
    }
}

export const storeService = new StoreService();