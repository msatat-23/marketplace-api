import { z } from "zod";

export const syrianPhoneSchema = z.string().transform((value, ctx) => {
    let phone = value.replace(/\s+/g, "");

    if (phone.startsWith("+963")) {
        phone = phone.slice(4);
    } else if (phone.startsWith("963")) {
        phone = phone.slice(3);
    } else if (phone.startsWith("0")) {
        phone = phone.slice(1);
    }

    if (!/^9\d{8}$/.test(phone)) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Invalid Syrian phone number",
        });

        return z.NEVER;
    }

    return `+963${phone}`;
});