import { z } from "zod";

export const createStoreApplicationSchema = z.object({
    cityId: z.string().uuid(),
    name: z.string().trim().min(2).max(100),
    storeType: z.string().trim().min(2).max(50),
    description: z.string().trim().min(10).max(2000),
    cardImageUrl: z.string().trim().url(),
    email: z.string().trim().email(),
});

export const updateStoreApplicationSchema = z
    .object({
        cityId: z.string().uuid().optional(),
        name: z.string().trim().min(2).max(100).optional(),
        storeType: z.string().trim().min(2).max(50).optional(),
        description: z.string().trim().min(10).max(2000).optional(),
        cardImageUrl: z.string().trim().url().optional(),
        email: z.string().trim().email().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: "At least one field is required",
    });

export const storeApplicationIdParamSchema = z.object({
    id: z.string().uuid(),
});