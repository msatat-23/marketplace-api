import { z } from "zod";

export const listingIdParamSchema = z.object({
    listingId: z.string().uuid(),
});

export const listingImageIdParamSchema = z.object({
    id: z.string().uuid(),
});

export const createListingImageSchema = z.object({
    imageUrl: z.string().trim().url(),
    sortOrder: z.number().int().min(0).optional(),
    isCover: z.boolean().optional(),
});

export const createManyListingImagesSchema = z.object({
    images: z.array(createListingImageSchema).min(1).max(20),
});

export const updateListingImageSchema = z
    .object({
        imageUrl: z.string().trim().url().optional(),
        sortOrder: z.number().int().min(0).optional(),
        isCover: z.boolean().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: "At least one field is required",
    });

export const reorderListingImagesSchema = z.object({
    images: z.array(
        z.object({
            id: z.string().uuid(),
            sortOrder: z.number().int().min(0),
        })
    ).min(1),
});