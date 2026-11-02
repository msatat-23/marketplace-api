export type UpdateProfileInput = {
    fullName?: string;
    email?: string;
    cityId?: string;
    gender?: "MALE" | "FEMALE";
    birthDate?: Date;
    avatarUrl?: string;
};

export type RequestPhoneChangeInput = {
    newPhone: string;
};

export type VerifyPhoneChangeInput = {
    newPhone: string;
    code: string;
};