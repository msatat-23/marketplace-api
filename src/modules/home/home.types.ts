import { z } from "zod";
import {
    homeFeedQuerySchema,
    homeSectionListingsQuerySchema,
} from "./home.validation";

export type HomeFeedQuery = z.infer<typeof homeFeedQuerySchema>;

export type HomeSectionListingsQuery = z.infer<
    typeof homeSectionListingsQuerySchema
>;

export type HomeListingCursorPayload = {
    isFeatured: boolean;
    publishedAt: string | null;
    createdAt: string;
    id: string;
};