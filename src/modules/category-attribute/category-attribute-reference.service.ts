import { prisma } from "../../lib/prisma";
import { AppError } from "../../core/errors/app-error";
import * as repository from "./category-attribute.repository";

export const getReferenceOptions = async (
    attributeId: string,
    dependsOnReferenceId?: string
) => {
    const attribute = await repository.findAttributeById(attributeId);

    if (!attribute) {
        throw new AppError("Attribute not found", 404);
    }

    if (attribute.dataType !== "REFERENCE") {
        throw new AppError("This attribute is not a reference attribute", 400);
    }

    switch (attribute.referenceSource) {
        case "GOVERNORATE":
            return prisma.governorate.findMany({
                orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
            });

        case "CITY":
            return prisma.city.findMany({
                where: dependsOnReferenceId
                    ? { governorateId: dependsOnReferenceId }
                    : undefined,
                orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
            });

        case "REGION":
            return prisma.region.findMany({
                where: dependsOnReferenceId
                    ? { cityId: dependsOnReferenceId }
                    : undefined,
                orderBy: [{ name: "asc" }],
            });

        case "CATEGORY":
            return prisma.category.findMany({
                where: {
                    isActive: true,
                    ...(dependsOnReferenceId ? { parentId: dependsOnReferenceId } : {}),
                },
                orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
            });

        case "STORE_CATEGORY":
            return prisma.storeCategory.findMany({
                where: {
                    isActive: true,
                    ...(dependsOnReferenceId ? { parentId: dependsOnReferenceId } : {}),
                },
                orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
            });

        case "CAR_MODEL":
            return prisma.carModel.findMany({
                where: dependsOnReferenceId
                    ? { categoryId: dependsOnReferenceId }
                    : undefined,
                orderBy: [{ name: "asc" }],
            });

        default:
            throw new AppError("Unsupported reference source", 400);
    }
};