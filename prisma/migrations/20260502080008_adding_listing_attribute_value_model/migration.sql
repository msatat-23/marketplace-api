/*
  Warnings:

  - A unique constraint covering the columns `[parentId,name]` on the table `Category` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[categoryId,name]` on the table `CategoryAttribute` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[storeCategoryId,name]` on the table `CategoryAttribute` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[attributeId,value]` on the table `CategoryAttributeOption` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[storeId,parentId,name]` on the table `StoreCategory` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateTable
CREATE TABLE "ListingAttributeValueOption" (
    "id" TEXT NOT NULL,
    "listingAttributeValueId" TEXT NOT NULL,
    "optionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ListingAttributeValueOption_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ListingAttributeValueOption_listingAttributeValueId_optionI_key" ON "ListingAttributeValueOption"("listingAttributeValueId", "optionId");

-- CreateIndex
CREATE UNIQUE INDEX "Category_parentId_name_key" ON "Category"("parentId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "CategoryAttribute_categoryId_name_key" ON "CategoryAttribute"("categoryId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "CategoryAttribute_storeCategoryId_name_key" ON "CategoryAttribute"("storeCategoryId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "CategoryAttributeOption_attributeId_value_key" ON "CategoryAttributeOption"("attributeId", "value");

-- CreateIndex
CREATE UNIQUE INDEX "StoreCategory_storeId_parentId_name_key" ON "StoreCategory"("storeId", "parentId", "name");

-- AddForeignKey
ALTER TABLE "ListingAttributeValueOption" ADD CONSTRAINT "ListingAttributeValueOption_listingAttributeValueId_fkey" FOREIGN KEY ("listingAttributeValueId") REFERENCES "ListingAttributeValue"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ListingAttributeValueOption" ADD CONSTRAINT "ListingAttributeValueOption_optionId_fkey" FOREIGN KEY ("optionId") REFERENCES "CategoryAttributeOption"("id") ON DELETE CASCADE ON UPDATE CASCADE;
