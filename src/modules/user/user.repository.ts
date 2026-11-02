import { prisma } from "../../lib/prisma";
import { UpdateProfileInput } from "./user.types";

export const findUserById = async (userId: string) => {
    return prisma.user.findUnique({
        where: { id: userId },
        include: {
            city: true,
        },
    });
};

export const findUserByPhone = async (phone: string) => {
    return prisma.user.findUnique({
        where: { phone },
    });
};

export const findUserByEmail = async (email: string) => {
    return prisma.user.findFirst({
        where: { email },
    });
};

export const updateUserProfile = async (
    userId: string,
    payload: UpdateProfileInput
) => {
    return prisma.user.update({
        where: { id: userId },
        data: payload,
        include: {
            city: true,
        },
    });
};

export const updateUserPhone = async (userId: string, phone: string) => {
    return prisma.user.update({
        where: { id: userId },
        data: {
            phone,
            phoneVerified: true,
        },
        include: {
            city: true,
        },
    });
};

export const deleteUser = async (userId: string) => {
    return prisma.user.delete({
        where: { id: userId },
    });
};