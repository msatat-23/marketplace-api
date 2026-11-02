import { z } from "zod";
import {
    ListingCondition,
    ListingCurrency,
    SellerType,
} from "../../generated/prisma/client";
import { syrianPhoneSchema } from "../auth/syria-phone.schema";

export const listingIdParamSchema = z.object({
    id: z.string().uuid(),
});

export const createListingSchema = z.object({
    categoryId: z.string().uuid(),
    storeId: z.string().uuid().nullable().optional(),
    storeCategoryId: z.string().uuid().nullable().optional(),
    governorateId: z.string().uuid(),
    cityId: z.string().uuid(),
    regionId: z.string().uuid(),
    sellerType: z.nativeEnum(SellerType),
    title: z.string().trim().min(3).max(200),
    description: z.string().trim().min(10).max(10000),
    price: z.number().positive(),
    currency: z.nativeEnum(ListingCurrency),
    video: z.string().trim().url().optional(),
    condition: z.nativeEnum(ListingCondition),
    phone: syrianPhoneSchema.optional(),
    whatsapp: syrianPhoneSchema.optional(),
    imageUrls: z.array(z.string().trim().url()).max(20).optional(),
});

export const updateListingSchema = z
    .object({
        categoryId: z.string().uuid().optional(),
        storeId: z.string().uuid().nullable().optional(),
        storeCategoryId: z.string().uuid().nullable().optional(),
        governorateId: z.string().uuid().optional(),
        cityId: z.string().uuid().optional(),
        regionId: z.string().uuid().optional(),
        sellerType: z.nativeEnum(SellerType).optional(),
        title: z.string().trim().min(3).max(200).optional(),
        description: z.string().trim().min(10).max(10000).optional(),
        price: z.number().positive().optional(),
        currency: z.nativeEnum(ListingCurrency).optional(),
        video: z.string().trim().url().nullable().optional(),
        condition: z.nativeEnum(ListingCondition).optional(),
        phone: syrianPhoneSchema.nullable().optional(),
        whatsapp: syrianPhoneSchema.nullable().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: "At least one field is required",
    });

export const replaceListingImagesSchema = z.object({
    imageUrls: z.array(z.string().trim().url()).min(1).max(20),
});

const rawDynamicFilterValueSchema: z.ZodType<
    string | string[] | number | boolean | { min?: number; max?: number }
> = z.union([
    z.string(),
    z.array(z.string()),
    z.number(),
    z.boolean(),
    z.object({
        min: z.number().optional(),
        max: z.number().optional(),
    }),
]);

const parseDynamicFilters = (value: unknown) => {
    if (value == null || value === "") {
        return {};
    }

    if (typeof value !== "string") {
        throw new Error("filters must be a JSON string");
    }

    const parsed = JSON.parse(value) as unknown;

    return z.record(z.string(), rawDynamicFilterValueSchema).parse(parsed);
};

export const getPublishedListingsByCategoryQuerySchema = z
    .object({
        page: z.coerce.number().int().min(1).optional().default(1),
        limit: z.coerce.number().int().min(1).max(50).optional().default(12),
        sortBy: z
            .enum(["newest", "oldest", "price_asc", "price_desc"])
            .optional()
            .default("newest"),
        minPrice: z.coerce.number().positive().optional(),
        maxPrice: z.coerce.number().positive().optional(),
        governorateId: z.string().uuid().optional(),
        cityId: z.string().uuid().optional(),
        regionId: z.string().uuid().optional(),
        condition: z.nativeEnum(ListingCondition).optional(),
        sellerType: z.nativeEnum(SellerType).optional(),
        filters: z
            .preprocess((value) => parseDynamicFilters(value), z.record(z.string(), rawDynamicFilterValueSchema))
            .optional()
            .default({}),
    })
    .refine(
        (data) =>
            data.minPrice === undefined ||
            data.maxPrice === undefined ||
            data.minPrice <= data.maxPrice,
        {
            message: "minPrice must be less than or equal to maxPrice",
            path: ["minPrice"],
        }
    );

export const searchPublishedListingsQuerySchema = z
    .object({
        q: z.string().trim().min(1).max(200),
        categoryId: z.string().uuid().optional(),
        page: z.coerce.number().int().min(1).optional().default(1),
        limit: z.coerce.number().int().min(1).max(50).optional().default(12),
        sortBy: z
            .enum(["newest", "oldest", "price_asc", "price_desc"])
            .optional()
            .default("newest"),
        minPrice: z.coerce.number().positive().optional(),
        maxPrice: z.coerce.number().positive().optional(),
        governorateId: z.string().uuid().optional(),
        cityId: z.string().uuid().optional(),
        regionId: z.string().uuid().optional(),
        condition: z.nativeEnum(ListingCondition).optional(),
        sellerType: z.nativeEnum(SellerType).optional(),
        filters: z
            .preprocess(
                (value) => parseDynamicFilters(value),
                z.record(z.string(), rawDynamicFilterValueSchema)
            )
            .optional()
            .default({}),
    })
    .refine(
        (data) =>
            data.minPrice === undefined ||
            data.maxPrice === undefined ||
            data.minPrice <= data.maxPrice,
        {
            message: "minPrice must be less than or equal to maxPrice",
            path: ["minPrice"],
        }
    );