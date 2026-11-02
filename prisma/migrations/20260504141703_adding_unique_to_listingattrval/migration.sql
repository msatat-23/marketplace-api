/*
  Warnings:

  - A unique constraint covering the columns `[listingId,categoryAttributeId]` on the table `ListingAttributeValue` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "ListingAttributeValue_listingId_categoryAttributeId_key" ON "ListingAttributeValue"("listingId", "categoryAttributeId");
