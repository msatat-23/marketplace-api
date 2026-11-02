import { z } from "zod";

export const listingIdParamSchema = z.object({
    listingId: z.string().uuid(),
});