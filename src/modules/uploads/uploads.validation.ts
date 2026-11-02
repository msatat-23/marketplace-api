import { z } from "zod";
import { uploadPurposes } from "./uploads.types";

export const signUploadSchema = z.object({
    purpose: z.enum(uploadPurposes),
    entityId: z.string().uuid().optional(),
    fileName: z.string().trim().min(1),
    mimeType: z.string().trim().min(1),
    fileSize: z.number().positive(),
});

export const confirmUploadSchema = z.object({
    purpose: z.enum(uploadPurposes),
    entityId: z.string().uuid().optional(),
    secureUrl: z.string().url(),
    publicId: z.string().trim().min(1),
    resourceType: z.enum(["image", "video"]),
    bytes: z.number().positive().optional(),
    format: z.string().trim().min(1).optional(),
});


export const deleteCategoryIconSchema = z.object({
    params: z.object({
        categoryId: z.uuid(),
    }),
});