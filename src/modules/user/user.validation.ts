import { z } from "zod";
import { syrianPhoneSchema } from "../auth/syria-phone.schema";

export const updateProfileSchema = z
    .object({
        fullName: z.string().trim().min(2).max(100).optional(),
        email: z.string().trim().email().optional(),
        cityId: z.string().uuid().optional(),
        gender: z.enum(["MALE", "FEMALE"]).optional(),
        birthDate: z.coerce.date().optional(),
        avatarUrl: z.string().trim().url().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: "At least one field is required",
    });

export const requestPhoneChangeSchema = z.object({
    newPhone: syrianPhoneSchema,
});

export const verifyPhoneChangeSchema = z.object({
    newPhone: syrianPhoneSchema,
    code: z.string().length(6),
});

export const resendPhoneChangeCodeSchema = z.object({
    newPhone: syrianPhoneSchema,
});