import { z } from "zod";
import { syrianPhoneSchema } from "./syria-phone.schema";

export const registerSchema = z.object({
    fullName: z.string().min(2).max(100),
    phone: syrianPhoneSchema,
    password: z.string().min(8).max(100),
});

export const additionalRegisterSchema = z.object({
    email: z.string().email().optional(),
    cityId: z.string().uuid().optional(),
    gender: z.enum(["MALE", "FEMALE"]).optional(),
    birthDate: z.date().optional(),
    avatarUrl: z.string().url().optional(),
});

export const loginSchema = z.object({
    phone: syrianPhoneSchema,
    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .max(100)

});

//   .regex(
//             /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).+$/,
//             "Password must contain at least one uppercase letter, one number, and one special character"
//         ),

export const verifyPhoneSchema = z.object({
    phone: syrianPhoneSchema,
    code: z.string().length(6)
});

export const refreshTokenSchema = z.object({
    refreshToken: z.string().min(1),
});

export const resendVerificationCodeSchema = z.object({
    phone: syrianPhoneSchema,
});

export const forgotPasswordSchema = z.object({
    phone: syrianPhoneSchema,
});

export const verifyResetCodeSchema = z.object({
    phone: syrianPhoneSchema,
    code: z.string().length(6),
});

export const resetPasswordSchema = z.object({
    phone: syrianPhoneSchema,
    resetToken: z.string().min(1),
    newPassword: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .max(100),
});

export const changePasswordSchema = z.object({
    currentPassword: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .max(100),
    newPassword: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .max(100),
}).refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different from current password",
    path: ["newPassword"],
});