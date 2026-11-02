import { prisma } from "../../lib/prisma";

type CreateUserData = {
    fullName: string;
    phone: string;
    passwordHash: string;
};

export const findUserByPhone = async (phone: string) => {
    return prisma.user.findUnique({
        where: { phone },
    });
};

export const findUserById = async (id: string) => {
    return prisma.user.findUnique({
        where: { id },
    });
};

export const createUser = async (data: CreateUserData) => {
    return prisma.user.create({
        data,
    });
};

export const updateLastLoginAt = async (id: string) => {
    return prisma.user.update({
        where: { id },
        data: {
            lastLoginAt: new Date(),
        },
    });
};

export const markPhoneAsVerified = async (id: string) => {
    return prisma.user.update({
        where: { id },
        data: {
            phoneVerified: true,
            status: "ACTIVE"
        }
    });
};

export const updatePasswordHash = async (id: string, passwordHash: string) => {
    return prisma.user.update({
        where: { id },
        data: {
            passwordHash,
        },
    });
};