declare namespace Express {
    interface UserPayload {
        id: string;
        role: "USER" | "ADMIN" | "SUPERADMIN";
    }

    interface Request {
        user?: UserPayload;
    }
}