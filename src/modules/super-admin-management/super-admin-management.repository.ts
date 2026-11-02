import { prisma } from "../../lib/prisma";
import type { CreateAdminInput } from "./super-admin-management.types";

export const findUserByPhone = async (phone: string) => {
    return prisma.user.findUnique({
        where: { phone },
    });
};

export const createAdmin = async (
    input: CreateAdminInput & { passwordHash: string }
) => {
    return prisma.user.create({
        data: {
            fullName: input.fullName,
            phone: input.phone,
            passwordHash: input.passwordHash,
            role: input.role,
            status: "ACTIVE",
        },
    });
};