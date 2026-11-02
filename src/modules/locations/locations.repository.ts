import { prisma } from "../../lib/prisma";
import { Prisma } from "../../generated/prisma/client";
import type {
    SearchCitiesQuery,
    SearchGovernoratesQuery,
    SearchRegionsQuery,
} from "./locations.types";

export const searchGovernoratesRepository = async ({
    q,
    limit,
}: SearchGovernoratesQuery) => {
    const where: Prisma.GovernorateWhereInput = {};

    if (q) {
        where.name = {
            contains: q,
            mode: "insensitive",
        };
    }

    const governorates = await prisma.governorate.findMany({
        where,
        take: limit,
        orderBy: [{ sortOrder: "asc" }],
        select: {
            id: true,
            name: true,
        },
    });

    return governorates;
};

export const searchCitiesRepository = async ({
    q,
    limit,
    governorateId,
}: SearchCitiesQuery) => {
    const where: Prisma.CityWhereInput = {};

    if (governorateId) {
        where.governorateId = governorateId;
    }

    if (q) {
        where.OR = [
            {
                name: {
                    contains: q,
                    mode: "insensitive",
                },
            },
            {
                governorate: {
                    name: {
                        contains: q,
                        mode: "insensitive",
                    },
                },
            },
        ];
    }

    const cities = await prisma.city.findMany({
        where,
        take: limit,
        orderBy: [{ isMain: "desc" }, { sortOrder: "asc" }],
        select: {
            id: true,
            name: true,
            governorate: {
                select: {
                    name: true,
                },
            },
        },
    });

    return cities;
};

export const searchRegionsRepository = async ({
    q,
    limit,
    cityId,
}: SearchRegionsQuery) => {
    const where: Prisma.RegionWhereInput = {};

    if (cityId) {
        where.cityId = cityId;
    }

    if (q) {
        where.OR = [
            {
                name: {
                    contains: q,
                    mode: "insensitive",
                },
            },
            {
                city: {
                    name: {
                        contains: q,
                        mode: "insensitive",
                    },
                },
            },
        ];
    }

    const regions = await prisma.region.findMany({
        where,
        take: limit,
        select: {
            id: true,
            name: true,
            city: {
                select: {
                    name: true,
                },
            },
        },
    });

    return regions;
};