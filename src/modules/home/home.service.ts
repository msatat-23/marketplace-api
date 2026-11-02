import { AppError } from "../../core/errors/app-error";
import * as homeRepository from "./home.repository";
import {
    HomeFeedQuery,
    HomeListingCursorPayload,
    HomeSectionListingsQuery,
} from "./home.types";

const encodeCursor = (payload: HomeListingCursorPayload) => {
    return Buffer.from(JSON.stringify(payload), "utf-8").toString("base64url");
};

const decodeCursor = (cursor: string): HomeListingCursorPayload => {
    try {
        const decoded = Buffer.from(cursor, "base64url").toString("utf-8");
        const parsed = JSON.parse(decoded) as HomeListingCursorPayload;

        if (
            typeof parsed?.id !== "string" ||
            typeof parsed?.isFeatured !== "boolean" ||
            typeof parsed?.createdAt !== "string" ||
            !("publishedAt" in parsed)
        ) {
            throw new Error("Invalid cursor payload");
        }

        return parsed;
    } catch {
        throw new AppError("Invalid cursor", 400);
    }
};

const buildPagination = (
    items: Array<{
        id: string;
        isFeatured: boolean;
        publishedAt: Date | null;
        createdAt: Date;
    }>,
    limit: number,
    hasMore: boolean
) => {
    const lastItem = items[items.length - 1];

    return {
        limit,
        nextCursor:
            hasMore && lastItem
                ? encodeCursor(
                    homeRepository.buildNextCursorFromListing(lastItem)
                )
                : null,
        hasMore,
    };
};

const getDescendantCategoryIds = async (
    categoryId: string
): Promise<string[]> => {
    const children = await homeRepository.findActiveChildCategories(categoryId);

    if (children.length === 0) {
        return [categoryId];
    }

    const nestedIds = await Promise.all(
        children.map((child) => getDescendantCategoryIds(child.id))
    );

    return nestedIds.flat();
};

// home.service.ts
export const getHomeFeed = async (query: HomeFeedQuery) => {
    const sections = await homeRepository.findHomeSections(query.sectionLimit);

    const rowsWithNullable = await Promise.all(
        sections.map(async (section) => {
            const leafCategoryIds = await getDescendantCategoryIds(section.id);

            const [result, totalItems] = await Promise.all([
                homeRepository.findHomeSectionListings({
                    categoryIds: leafCategoryIds,
                    limit: query.itemLimit,
                    cityId: query.cityId,
                }),
                homeRepository.countHomeSectionListings(leafCategoryIds, query.cityId),
            ]);

            if (!result.items.length) {
                return null;
            }

            return {
                section,
                items: result.items,
                totalItems,
                pagination: buildPagination(
                    result.items.map((item) => ({
                        id: item.id,
                        isFeatured: item.isFeatured,
                        publishedAt: item.publishedAt,
                        createdAt: item.createdAt,
                    })),
                    query.itemLimit,
                    result.hasMore
                ),
            };
        })
    );

    const rows = rowsWithNullable.filter(Boolean);

    return {
        rows,
    };
};

export const getHomeSectionListings = async (
    categoryId: string,
    query: HomeSectionListingsQuery
) => {
    const category = await homeRepository.findHomeSectionById(categoryId);

    if (!category) {
        throw new AppError("Home section category not found", 404);
    }

    const decodedCursor = query.cursor ? decodeCursor(query.cursor) : undefined;

    const leafCategoryIds = await getDescendantCategoryIds(categoryId);

    const [result, totalItems] = await Promise.all([
        homeRepository.findHomeSectionListings({
            categoryIds: leafCategoryIds,
            limit: query.limit,
            cursor: decodedCursor,
            cityId: query.cityId,
        }),
        homeRepository.countHomeSectionListings(leafCategoryIds, query.cityId),
    ]);

    return {
        section: category,
        items: result.items,
        totalItems,
        pagination: buildPagination(
            result.items.map((item) => ({
                id: item.id,
                isFeatured: item.isFeatured,
                publishedAt: item.publishedAt,
                createdAt: item.createdAt,
            })),
            query.limit,
            result.hasMore
        ),
    };
};