import { z } from "zod";
import { UserRole } from "../../generated/prisma/client";
import { syrianPhoneSchema } from "../auth/syria-phone.schema";

export const createAdminSchema = z.object({
    fullName: z.string().trim().min(3).max(120),
    phone: syrianPhoneSchema,
    password: z.string().min(8).max(100),
    role: z.enum(["ADMIN", "SUPERADMIN"]),
});