import { prisma } from "../../lib/prisma";
import { CreateSessionInput } from "./auth.types";

export const createSession = async (input: CreateSessionInput) => {
    return prisma.session.create({
        data: input,
    });
};

export const findSessionById = async (id: string) => {
    return prisma.session.findUnique({
        where: { id },
    });
};

export const updateSessionRefreshTokenHash = async (
    id: string,
    refreshTokenHash: string,
    expiresAt: Date
) => {
    return prisma.session.update({
        where: { id },
        data: {
            refreshTokenHash,
            expiresAt,
        },
    });
};

export const revokeSession = async (id: string) => {
    return prisma.session.update({
        where: { id },
        data: {
            revokedAt: new Date(),
        },
    });
};