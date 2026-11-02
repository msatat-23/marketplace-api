import bcrypt from "bcryptjs";

export const hashValue = async (password: string) => {
    return bcrypt.hash(password, 10);
};

export const compareValue = async (plainPassword: string, hashedValue: string) => {
    return bcrypt.compare(plainPassword, hashedValue);
}