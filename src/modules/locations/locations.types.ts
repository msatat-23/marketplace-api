export type GovernorateSelectOption = {
    value: string;
    label: string;
};

export type CitySelectOption = {
    value: string;
    label: string;
};

export type RegionSelectOption = {
    value: string;
    label: string;
};

export type SearchGovernoratesQuery = {
    q: string;
    limit: number;
};

export type SearchCitiesQuery = {
    q: string;
    limit: number;
    governorateId?: string;
};

export type SearchRegionsQuery = {
    q: string;
    limit: number;
    cityId?: string;
};

export type SearchGovernoratesResponse = {
    items: GovernorateSelectOption[];
};

export type SearchCitiesResponse = {
    items: CitySelectOption[];
};

export type SearchRegionsResponse = {
    items: RegionSelectOption[];
};