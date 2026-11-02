export type UpsertListingAttributeValueInput = {
    categoryAttributeId: string;
    referenceId?: string | null;
    valueText?: string | null;
    valueInt?: number | null;
    valueDecimal?: number | null;
    valueBoolean?: boolean | null;
    valueDate?: string | null;
    optionId?: string | null;
    optionIds?: string[] | null;
};

export type BulkUpsertListingAttributeValuesInput = {
    values: UpsertListingAttributeValueInput[];
};