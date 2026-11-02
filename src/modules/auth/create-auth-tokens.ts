import { signAccessToken, signRefreshToken } from "../../lib/jwt";
import { hashValue } from "../../lib/password";
import { UserRole } from "./auth.types";
import * as sessionRepository from "./session.repositoty";

const REFRESH_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export const createAuthTokens = async (userId: string, role: UserRole) => {
    const refreshExpiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

    const session = await sessionRepository.createSession({
        userId,
        refreshTokenHash: "",
        expiresAt: refreshExpiresAt,
    });

    const accessToken = signAccessToken({ userId, role });

    const refreshToken = signRefreshToken({
        userId,
        sessionId: session.id,
        role
    });

    const refreshTokenHash = await hashValue(refreshToken);

    await sessionRepository.updateSessionRefreshTokenHash(
        session.id,
        refreshTokenHash,
        refreshExpiresAt
    );

    return {
        accessToken,
        refreshToken,
    };
};