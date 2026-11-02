import { AppError } from "../../core/errors/app-error";
import * as repository from "./listing-view.repository";

const VIEW_COOLDOWN_MINUTES = 30;

const normalizeIpAddress = (ipAddress: string) => {
    if (!ipAddress) {
        return "";
    }

    return ipAddress.trim();
};

export const createListingView = async (input: {
    listingId: string;
    ipAddress: string;
    userId?: string;
}) => {
    const listing = await repository.findListingById(input.listingId);

    if (!listing) {
        throw new AppError("Listing not found", 404);
    }

    const ipAddress = normalizeIpAddress(input.ipAddress);

    if (!ipAddress) {
        throw new AppError("IP address is required", 400);
    }

    const since = new Date(Date.now() - VIEW_COOLDOWN_MINUTES * 60 * 1000);

    if (input.userId) {
        const recentUserView = await repository.findRecentViewByListingAndUser(
            input.listingId,
            input.userId,
            since
        );

        if (recentUserView) {
            return {
                created: false,
                message: "View already counted recently",
            };
        }
    } else {
        const recentIpView = await repository.findRecentViewByListingAndIp(
            input.listingId,
            ipAddress,
            since
        );

        if (recentIpView) {
            return {
                created: false,
                message: "View already counted recently",
            };
        }
    }

    const view = await repository.createListingView({
        listingId: input.listingId,
        userId: input.userId,
        ipAddress,
    });

    return {
        created: true,
        message: "View counted successfully",
        data: view,
    };
};

export const getListingViewsStats = async (listingId: string) => {
    const listing = await repository.findListingById(listingId);

    if (!listing) {
        throw new AppError("Listing not found", 404);
    }

    const [totalViews, uniqueUsers, uniqueIps] = await Promise.all([
        repository.countListingViews(listingId),
        repository.countUniqueViewersByUser(listingId),
        repository.countUniqueViewersByIp(listingId),
    ]);

    return {
        listingId,
        totalViews,
        uniqueUsers,
        uniqueIps,
    };
};

export const getListingViews = async (listingId: string) => {
    const listing = await repository.findListingById(listingId);

    if (!listing) {
        throw new AppError("Listing not found", 404);
    }

    return repository.listListingViews(listingId);
};