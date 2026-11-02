/*
  Warnings:

  - Added the required column `cityId` to the `Listing` table without a default value. This is not possible if the table is not empty.
  - Added the required column `governorateId` to the `Listing` table without a default value. This is not possible if the table is not empty.
  - Added the required column `regionId` to the `Listing` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Listing" ADD COLUMN     "cityId" TEXT NOT NULL,
ADD COLUMN     "governorateId" TEXT NOT NULL,
ADD COLUMN     "regionId" TEXT NOT NULL;

-- CreateIndex
CREATE INDEX "Listing_governorateId_idx" ON "Listing"("governorateId");

-- CreateIndex
CREATE INDEX "Listing_cityId_idx" ON "Listing"("cityId");

-- CreateIndex
CREATE INDEX "Listing_regionId_idx" ON "Listing"("regionId");

-- CreateIndex
CREATE INDEX "Listing_categoryId_cityId_status_idx" ON "Listing"("categoryId", "cityId", "status");

-- AddForeignKey
ALTER TABLE "Listing" ADD CONSTRAINT "Listing_governorateId_fkey" FOREIGN KEY ("governorateId") REFERENCES "Governorate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Listing" ADD CONSTRAINT "Listing_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "City"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Listing" ADD CONSTRAINT "Listing_regionId_fkey" FOREIGN KEY ("regionId") REFERENCES "Region"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
