import { z } from "zod";

export const searchLogIdParamSchema = z.object({
    id: z.string().uuid(),
});

export const createSearchLogSchema = z.object({
    text: z.string().trim().min(1).max(255),
});