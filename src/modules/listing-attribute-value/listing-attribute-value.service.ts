import { AppError } from "../../core/errors/app-error";
import * as repository from "./listing-attribute-value.repository";
import {
    BulkUpsertListingAttributeValuesInput,
    UpsertListingAttributeValueInput,
} from "./listing-attribute-value.types";

const ensureCarModelMatchesListingCategory = async (
    listing: NonNullable<Awaited<ReturnType<typeof repository.findListingByIdAndOwner>>>,
    attribute: NonNullable<Awaited<ReturnType<typeof repository.findCategoryAttributeById>>>,
    referenceId: string
) => {
    if (attribute.dataType !== "REFERENCE") {
        return;
    }

    if (attribute.referenceSource !== "CAR_MODEL") {
        return;
    }

    const carModel = await repository.findCarModelById(referenceId);

    if (!carModel) {
        throw new AppError("Referenced car model not found", 404);
    }

    if (carModel.categoryId !== listing.categoryId) {
        throw new AppError(
            "Selected car model does not belong to the listing category",
            400
        );
    }
};

const ensureListingOwnership = async (listingId: string, userId: string) => {
    const listing = await repository.findListingByIdAndOwner(listingId, userId);

    if (!listing) {
        throw new AppError("Listing not found", 404);
    }

    return listing;
};

const ensureAttributeBelongsToListing = async (
    listing: Awaited<ReturnType<typeof repository.findListingByIdAndOwner>>,
    categoryAttributeId: string
) => {
    if (!listing) {
        throw new AppError("Listing not found", 404);
    }

    const attribute = await repository.findCategoryAttributeById(categoryAttributeId);

    if (!attribute) {
        throw new AppError("Category attribute not found", 404);
    }

    if (attribute.categoryId) {
        if (attribute.categoryId !== listing.categoryId) {
            throw new AppError(
                "Attribute does not belong to the listing category",
                400
            );
        }

        return attribute;
    }

    if (attribute.storeCategoryId) {
        if (!listing.storeId) {
            throw new AppError(
                "Store category attributes can only be used for store listings",
                400
            );
        }

        if (!listing.storeCategoryId) {
            throw new AppError(
                "This listing is not assigned to a store category",
                400
            );
        }

        if (attribute.storeCategoryId !== listing.storeCategoryId) {
            throw new AppError(
                "Attribute does not belong to the listing store category",
                400
            );
        }

        return attribute;
    }

    throw new AppError("Invalid attribute ownership", 400);
};
const countFilledValueFields = (payload: UpsertListingAttributeValueInput) => {
    return [
        payload.referenceId !== undefined && payload.referenceId !== null,
        payload.valueText !== undefined && payload.valueText !== null,
        payload.valueInt !== undefined && payload.valueInt !== null,
        payload.valueDecimal !== undefined && payload.valueDecimal !== null,
        payload.valueBoolean !== undefined && payload.valueBoolean !== null,
        payload.valueDate !== undefined && payload.valueDate !== null,
        payload.optionId !== undefined && payload.optionId !== null,
        payload.optionIds !== undefined && payload.optionIds !== null,
    ].filter(Boolean).length;
};

const ensureExactlyOneValuePayload = (payload: UpsertListingAttributeValueInput) => {
    const filledCount = countFilledValueFields(payload);

    if (filledCount !== 1) {
        throw new AppError("Exactly one value payload must be provided", 400);
    }
};

const ensureOptionMatchesAttribute = async (
    optionId: string,
    categoryAttributeId: string
) => {
    const option = await repository.findCategoryAttributeOptionById(optionId);

    if (!option) {
        throw new AppError("Attribute option not found", 404);
    }

    if (option.attributeId !== categoryAttributeId) {
        throw new AppError("Option does not belong to the given attribute", 400);
    }

    if (!option.isActive) {
        throw new AppError("Attribute option is not active", 400);
    }

    return option;
};

const ensureOptionsMatchAttribute = async (
    optionIds: string[],
    categoryAttributeId: string
) => {
    const uniqueOptionIds = [...new Set(optionIds)];

    if (uniqueOptionIds.length !== optionIds.length) {
        throw new AppError("Duplicate option ids are not allowed", 400);
    }

    const options = await repository.findCategoryAttributeOptionsByIds(uniqueOptionIds);

    if (options.length !== uniqueOptionIds.length) {
        throw new AppError("One or more attribute options were not found", 404);
    }

    for (const option of options) {
        if (option.attributeId !== categoryAttributeId) {
            throw new AppError("One or more options do not belong to the given attribute", 400);
        }

        if (!option.isActive) {
            throw new AppError("One or more options are not active", 400);
        }
    }

    return options;
};

const ensureReferenceExists = async (
    referenceSource: string,
    referenceId: string
) => {
    switch (referenceSource) {
        case "GOVERNORATE": {
            const item = await repository.findGovernorateById(referenceId);
            if (!item) throw new AppError("Referenced governorate not found", 404);
            return item;
        }

        case "CITY": {
            const item = await repository.findCityById(referenceId);
            if (!item) throw new AppError("Referenced city not found", 404);
            return item;
        }

        case "REGION": {
            const item = await repository.findRegionById(referenceId);
            if (!item) throw new AppError("Referenced region not found", 404);
            return item;
        }

        case "CATEGORY": {
            const item = await repository.findCategoryById(referenceId);
            if (!item) throw new AppError("Referenced category not found", 404);
            return item;
        }

        case "STORE_CATEGORY": {
            const item = await repository.findStoreCategoryById(referenceId);
            if (!item) throw new AppError("Referenced store category not found", 404);
            return item;
        }

        case "CAR_MODEL": {
            const item = await repository.findCarModelById(referenceId);
            if (!item) throw new AppError("Referenced car model not found", 404);
            return item;
        }

        default:
            throw new AppError("Unsupported reference source", 400);
    }
};

const ensureReferenceDependencyRelation = async (input: {
    attribute: NonNullable<Awaited<ReturnType<typeof repository.findCategoryAttributeById>>>;
    dependencyAttribute: NonNullable<Awaited<ReturnType<typeof repository.findCategoryAttributeById>>>;
    dependencyValue: NonNullable<Awaited<ReturnType<typeof repository.findListingAttributeValueByListingAndAttribute>>>;
    currentReferenceId: string;
}) => {
    const { attribute, dependencyAttribute, dependencyValue, currentReferenceId } = input;

    if (attribute.dataType !== "REFERENCE") {
        return;
    }

    if (!attribute.referenceSource) {
        throw new AppError("Attribute referenceSource is missing", 400);
    }

    if (dependencyAttribute.dataType !== "REFERENCE") {
        return;
    }

    if (!dependencyAttribute.referenceSource) {
        return;
    }

    if (!dependencyValue.referenceId) {
        throw new AppError(
            "Dependency attribute must contain a reference value before using this attribute",
            400
        );
    }

    switch (attribute.referenceSource) {
        case "CITY": {
            if (dependencyAttribute.referenceSource !== "GOVERNORATE") {
                return;
            }

            const city = await repository.findCityById(currentReferenceId);

            if (!city) {
                throw new AppError("Referenced city not found", 404);
            }

            if (city.governorateId !== dependencyValue.referenceId) {
                throw new AppError(
                    "Selected city does not belong to the selected governorate",
                    400
                );
            }

            return;
        }

        case "REGION": {
            if (dependencyAttribute.referenceSource !== "CITY") {
                return;
            }

            const region = await repository.findRegionById(currentReferenceId);

            if (!region) {
                throw new AppError("Referenced region not found", 404);
            }

            if (region.cityId !== dependencyValue.referenceId) {
                throw new AppError(
                    "Selected region does not belong to the selected city",
                    400
                );
            }

            return;
        }

        case "CATEGORY": {
            if (dependencyAttribute.referenceSource !== "CATEGORY") {
                return;
            }

            const category = await repository.findCategoryById(currentReferenceId);

            if (!category) {
                throw new AppError("Referenced category not found", 404);
            }

            if (category.parentId !== dependencyValue.referenceId) {
                throw new AppError(
                    "Selected category does not belong to the selected parent category",
                    400
                );
            }

            return;
        }

        case "STORE_CATEGORY": {
            if (dependencyAttribute.referenceSource !== "STORE_CATEGORY") {
                return;
            }

            const storeCategory = await repository.findStoreCategoryById(currentReferenceId);

            if (!storeCategory) {
                throw new AppError("Referenced store category not found", 404);
            }

            if (storeCategory.parentId !== dependencyValue.referenceId) {
                throw new AppError(
                    "Selected store category does not belong to the selected parent store category",
                    400
                );
            }

            return;
        }


        default:
            return;
    }
};

const ensureDependencySatisfied = async (
    listingId: string,
    attribute: Awaited<ReturnType<typeof repository.findCategoryAttributeById>>,
    payload: UpsertListingAttributeValueInput
) => {
    if (!attribute?.dependsOnAttrId) {
        return null;
    }

    const dependencyValue = await repository.findListingAttributeValueByListingAndAttribute(
        listingId,
        attribute.dependsOnAttrId
    );

    if (!dependencyValue) {
        throw new AppError(
            "This attribute depends on another attribute that must be filled first",
            400
        );
    }

    const dependencyAttribute = await repository.findCategoryAttributeById(attribute.dependsOnAttrId);

    if (!dependencyAttribute) {
        throw new AppError("Dependency attribute not found", 404);
    }

    if (payload.referenceId) {
        await ensureReferenceDependencyRelation({
            attribute,
            dependencyAttribute,
            dependencyValue,
            currentReferenceId: payload.referenceId,
        });
    }

    return dependencyValue;
};

const validatePayloadAgainstAttributeType = async (
    attribute: Awaited<ReturnType<typeof repository.findCategoryAttributeById>>,
    payload: UpsertListingAttributeValueInput
) => {
    if (!attribute) {
        throw new AppError("Category attribute not found", 404);
    }

    ensureExactlyOneValuePayload(payload);

    switch (attribute.dataType) {
        case "TEXT":
        case "LONG_TEXT":
            if (payload.valueText == null) {
                throw new AppError("valueText is required for text attributes", 400);
            }
            return;

        case "NUMBER":
            if (payload.valueInt == null && payload.valueDecimal == null) {
                throw new AppError("valueInt or valueDecimal is required for number attributes", 400);
            }

            if (payload.valueInt != null && payload.valueDecimal != null) {
                throw new AppError("Only one of valueInt or valueDecimal can be provided", 400);
            }
            return;

        case "BOOLEAN":
            if (payload.valueBoolean == null) {
                throw new AppError("valueBoolean is required for boolean attributes", 400);
            }
            return;

        case "DATE":
            if (payload.valueDate == null) {
                throw new AppError("valueDate is required for date attributes", 400);
            }
            return;

        case "SELECT":
            if (payload.optionId == null) {
                throw new AppError("optionId is required for select attributes", 400);
            }

            await ensureOptionMatchesAttribute(payload.optionId, attribute.id);
            return;

        case "MULTI_SELECT":
            if (!payload.optionIds || payload.optionIds.length === 0) {
                throw new AppError("optionIds is required for multi-select attributes", 400);
            }

            await ensureOptionsMatchAttribute(payload.optionIds, attribute.id);
            return;

        case "REFERENCE":
            if (payload.referenceId == null) {
                throw new AppError("referenceId is required for reference attributes", 400);
            }

            if (!attribute.referenceSource) {
                throw new AppError("Attribute referenceSource is missing", 400);
            }

            await ensureReferenceExists(attribute.referenceSource, payload.referenceId);
            return;

        default:
            throw new AppError("Unsupported attribute type", 400);
    }
};

const validateRequiredAttributesIfNeeded = async (
    listingId: string
) => {
    return listingId;
};

export const listListingAttributeValues = async (listingId: string) => {
    const listing = await repository.findListingById(listingId);

    if (!listing) {
        throw new AppError("Listing not found", 404);
    }

    return repository.listValuesByListingId(listingId);
};

export const upsertListingAttributeValue = async (
    userId: string,
    listingId: string,
    payload: UpsertListingAttributeValueInput
) => {
    const listing = await ensureListingOwnership(listingId, userId);
    const attribute = await ensureAttributeBelongsToListing(listing, payload.categoryAttributeId);

    await validatePayloadAgainstAttributeType(attribute, payload);
    await ensureDependencySatisfied(listingId, attribute, payload);

    if (payload.referenceId) {
        await ensureCarModelMatchesListingCategory(listing, attribute, payload.referenceId);
    }

    await validateRequiredAttributesIfNeeded(listingId);

    return repository.upsertListingAttributeValue(listingId, payload);
};

export const bulkUpsertListingAttributeValues = async (
    userId: string,
    listingId: string,
    payload: BulkUpsertListingAttributeValuesInput
) => {
    const listing = await ensureListingOwnership(listingId, userId);

    const seen = new Set<string>();

    for (const item of payload.values) {
        if (seen.has(item.categoryAttributeId)) {
            throw new AppError("Duplicate categoryAttributeId in payload", 400);
        }
        seen.add(item.categoryAttributeId);

        const attribute = await ensureAttributeBelongsToListing(listing, item.categoryAttributeId);
        await validatePayloadAgainstAttributeType(attribute, item);
        await ensureDependencySatisfied(listingId, attribute, item);

        if (item.referenceId) {
            await ensureCarModelMatchesListingCategory(listing, attribute, item.referenceId);
        }
    }

    const results = [];
    for (const item of payload.values) {
        const result = await repository.upsertListingAttributeValue(listingId, item);
        results.push(result);
    }

    await validateRequiredAttributesIfNeeded(listingId);

    return results;
};

export const deleteListingAttributeValue = async (
    userId: string,
    id: string
) => {
    const value = await repository.findListingAttributeValueById(id);

    if (!value) {
        throw new AppError("Listing attribute value not found", 404);
    }

    const listing = await repository.findListingByIdAndOwner(value.listingId, userId);

    if (!listing) {
        throw new AppError("Listing not found", 404);
    }

    return repository.deleteListingAttributeValue(id);
};

