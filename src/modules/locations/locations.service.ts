import type {
    SearchCitiesQuery,
    SearchCitiesResponse,
    SearchGovernoratesQuery,
    SearchGovernoratesResponse,
    SearchRegionsQuery,
    SearchRegionsResponse,
} from "./locations.types";
import {
    searchCitiesRepository,
    searchGovernoratesRepository,
    searchRegionsRepository,
} from "./locations.repository";

export const searchGovernoratesService = async (
    query: SearchGovernoratesQuery
): Promise<SearchGovernoratesResponse> => {
    const governorates = await searchGovernoratesRepository(query);

    return {
        items: governorates.map((governorate) => ({
            value: governorate.id,
            label: governorate.name,
        })),
    };
};

export const searchCitiesService = async (
    query: SearchCitiesQuery
): Promise<SearchCitiesResponse> => {
    const cities = await searchCitiesRepository(query);

    return {
        items: cities.map((city) => ({
            value: city.id,
            label: city.governorate?.name
                ? `${city.name} - ${city.governorate.name}`
                : city.name,
        })),
    };
};

export const searchRegionsService = async (
    query: SearchRegionsQuery
): Promise<SearchRegionsResponse> => {
    const regions = await searchRegionsRepository(query);

    return {
        items: regions.map((region) => ({
            value: region.id,
            label: region.city?.name
                ? `${region.name} - ${region.city.name}`
                : region.name,
        })),
    };
};