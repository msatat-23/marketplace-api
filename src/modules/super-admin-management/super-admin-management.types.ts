import { UserRole } from "../../generated/prisma/client";

export type CreateAdminInput = {
    fullName: string;
    phone: string;
    password: string;
    role: UserRole;
};