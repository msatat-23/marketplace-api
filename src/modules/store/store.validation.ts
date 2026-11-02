import { z } from "zod";
import { syrianPhoneSchema } from "../auth/syria-phone.schema";

export const storeIdParamSchema = z.object({
    id: z.string().uuid(),
});

export const updateStoreSchema = z
    .object({
        cityId: z.string().uuid().optional(),
        name: z.string().trim().min(2).max(100).optional(),
        storeType: z.string().trim().min(2).max(50).optional(),
        description: z.string().trim().min(10).max(2000).optional(),
        cardImageUrl: z.string().trim().url().optional(),
        logoUrl: z.string().trim().url().optional(),
        coverUrl: z.string().trim().url().optional(),
        phone: syrianPhoneSchema.optional(),
        whatsapp: syrianPhoneSchema.optional(),
        email: z.string().trim().email().optional(),
        address: z.string().trim().min(2).max(255).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: "At least one field is required",
    });