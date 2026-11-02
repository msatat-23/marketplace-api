import { AppError } from "../../core/errors/app-error";
import { ListingStatus } from "../../generated/prisma/client";
import * as adminListingManagementRepository from "./admin-listing-management.repository";
import {
    AdminListingListFilters,
    ApproveListingInput,
    RejectListingInput,
    SummaryParams
} from "./admin-listing-management.types";

export const listListings = async (
    filters: AdminListingListFilters = {}
) => {
    return adminListingManagementRepository.listListings(filters);
};

const attachCarModelReferences = async (
    listing: NonNullable<Awaited<ReturnType<typeof adminListingManagementRepository.findListingById>>>
) => {
    const carModelIds = listing.listingAttributeValues
        .filter(
            (item) =>
                item.categoryAttribute.dataType === "REFERENCE" &&
                item.categoryAttribute.referenceSource === "CAR_MODEL" &&
                item.referenceId
        )
        .map((item) => item.referenceId as string);

    const uniqueCarModelIds = [...new Set(carModelIds)];

    if (uniqueCarModelIds.length === 0) {
        return listing;
    }

    const carModels = await adminListingManagementRepository.findCarModelsByIds(uniqueCarModelIds);

    const carModelMap = new Map(carModels.map((model) => [model.id, model]));

    return {
        ...listing,
        listingAttributeValues: listing.listingAttributeValues.map((item) => {
            if (
                item.categoryAttribute.dataType === "REFERENCE" &&
                item.categoryAttribute.referenceSource === "CAR_MODEL" &&
                item.referenceId
            ) {
                return {
                    ...item,
                    reference: carModelMap.get(item.referenceId) ?? null,
                };
            }

            return item;
        }),
    };
};

export const getListingsSummary = async (params: SummaryParams) => {
    return adminListingManagementRepository.getListingsSummary({ userId: params.userId ?? "", storeId: params.storeId ?? "" });
};

export const getListingById = async (id: string) => {
    const listing = await adminListingManagementRepository.findListingById(id);

    if (!listing) {
        throw new AppError("Listing not found", 404);
    }

    return attachCarModelReferences(listing);
};

export const approveListing = async (
    id: string,
    adminId: string,
    payload: ApproveListingInput
) => {
    const listing = await adminListingManagementRepository.findListingById(id);

    if (!listing) {
        throw new AppError("Listing not found", 404);
    }

    if (listing.sellerType !== "USER") {
        throw new AppError(
            "Only regular user listings can be approved manually",
            400
        );
    }

    if (listing.status !== ListingStatus.PENDING) {
        throw new AppError("Only pending listings can be approved", 400);
    }

    return adminListingManagementRepository.approveListing(id, adminId, payload);
};

export const rejectListing = async (
    id: string,
    adminId: string,
    payload: RejectListingInput
) => {
    const listing = await adminListingManagementRepository.findListingById(id);

    if (!listing) {
        throw new AppError("Listing not found", 404);
    }

    if (listing.sellerType !== "USER") {
        throw new AppError(
            "Only regular user listings can be rejected manually",
            400
        );
    }

    if (listing.status !== ListingStatus.PENDING) {
        throw new AppError("Only pending listings can be rejected", 400);
    }

    return adminListingManagementRepository.rejectListing(id, adminId, payload);
};