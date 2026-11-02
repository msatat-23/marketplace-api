import jwt, { SignOptions } from "jsonwebtoken";
import { UserRole } from "../modules/auth/auth.types";

if (!process.env.JWT_ACCESS_SECRET) {
    throw new Error("JWT_ACCESS_SECRET is not set");
}

if (!process.env.JWT_REFRESH_SECRET) {
    throw new Error("JWT_REFRESH_SECRET is not set");
}


const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET!;

const JWT_ACCESS_EXPIRES_IN =
    (process.env.JWT_ACCESS_EXPIRES_IN ?? "15m") as SignOptions["expiresIn"];

const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!;

const JWT_REFRESH_EXPIRES_IN =
    (process.env.JWT_REFRESH_EXPIRES_IN ?? "30d") as SignOptions["expiresIn"];

const RESET_TOKEN_SECRET = process.env.RESET_TOKEN_SECRET!;

export type JwtPayload = {
    userId: string;
    role: UserRole;
};

type RefreshTokenPayload = {
    userId: string;
    sessionId: string;
    role: UserRole;
};

export type ResetTokenPayload = {
    userId: string;
    phone: string;
};

export const signAccessToken = (payload: JwtPayload) => {
    return jwt.sign(payload, JWT_ACCESS_SECRET, {
        expiresIn: JWT_ACCESS_EXPIRES_IN,
    });
};

export const signRefreshToken = (payload: RefreshTokenPayload) => {
    return jwt.sign(payload, JWT_REFRESH_SECRET, {
        expiresIn: JWT_REFRESH_EXPIRES_IN,
    });
};

export const verifyAccessToken = (token: string) => {
    return jwt.verify(token, JWT_ACCESS_SECRET) as JwtPayload;
};

export const verifyRefreshToken = (token: string) => {
    return jwt.verify(
        token,
        JWT_REFRESH_SECRET
    ) as RefreshTokenPayload;
};

export const signResetToken = (payload: ResetTokenPayload) => {
    return jwt.sign(payload, RESET_TOKEN_SECRET, {
        expiresIn: "15m",
    });
};

export const verifyResetToken = (token: string) => {
    return jwt.verify(token, RESET_TOKEN_SECRET) as ResetTokenPayload;
};