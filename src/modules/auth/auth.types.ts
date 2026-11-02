export type Gender = "MALE" | "FEMALE";
export type UserRole = "USER" | "ADMIN" | "SUPERADMIN";
export type RegisterInput = {
    fullName: string;
    phone: string;
    password: string;
};

export type AdditionalRegisterInput = {
    email?: string;
    cityId?: string;
    gender?: Gender;
    birthDate?: Date;
    avatarUrl?: string;
};

export type LoginInput = {
    phone: string;
    password: string;
    requireAdmin?: boolean
};

export type CreatePhoneVerificationCodeInput = {
    userId: string;
    phone: string;
    codeHash: string;
    expiresAt: Date;
};

export type VerifyPhoneInput = {
    phone: string;
    code: string;
};

export type CreateSessionInput = {
    userId: string;
    refreshTokenHash: string;
    expiresAt: Date;
};

export type ResendVerificationCodeInput = {
    phone: string;
};

export type ForgotPasswordInput = {
    phone: string;
    requireAdmin?: boolean;
};

export type VerifyResetCodeInput = {
    phone: string;
    code: string;
    requireAdmin?: boolean;
};

export type ResetPasswordInput = {
    phone: string;
    resetToken: string;
    newPassword: string;
    requireAdmin?: boolean;
};

export type ChangePasswordInput = {
    currentPassword: string;
    newPassword: string;
};