import { prisma } from "../../lib/prisma";

export const findCategoryById = async (id: string) => {
    return prisma.category.findUnique({
        where: { id },
        include: {
            categories: {
                where: { isActive: true },
                select: { id: true },
            },
        },
    });
};

export const findCategoryAttributesByCategoryId = async (categoryId: string) => {
    return prisma.categoryAttribute.findMany({
        where: {
            categoryId,
            isActive: true,
        },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        include: {
            categoryAttributeOptions: {
                where: { isActive: true },
                orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
            },
        },
    });
};