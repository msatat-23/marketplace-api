import { AppError } from "../../core/errors/app-error";
import * as repository from "./listing-form-definition.repository";

export const getCategoryFormDefinition = async (categoryId: string) => {
    const category = await repository.findCategoryById(categoryId);

    if (!category || !category.isActive) {
        throw new AppError("Category not found", 404);
    }

    const attributes = await repository.findCategoryAttributesByCategoryId(categoryId);

    return {
        category: {
            id: category.id,
            name: category.name,
            parentId: category.parentId,
            isLeaf: category.categories.length === 0,
        },
        storeCategory: null,
        fields: attributes.map((attribute) => ({
            id: attribute.id,
            name: attribute.name,
            dataType: attribute.dataType,
            referenceSource: attribute.referenceSource,
            dependsOnAttrId: attribute.dependsOnAttrId,
            unit: attribute.unit,
            isRequired: attribute.isRequired,
            isFilterable: attribute.isFilterable,
            isSortable: attribute.isSortable,
            showInCard: attribute.showInCard,
            sortOrder: attribute.sortOrder,
            options: attribute.categoryAttributeOptions.map((option) => ({
                id: option.id,
                value: option.value,
                sortOrder: option.sortOrder,
            })),
        })),
    };
};