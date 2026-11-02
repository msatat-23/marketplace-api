/*
  Warnings:

  - The values [CAR_BRAND] on the enum `CategoryAttributeReferenceSource` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `brandId` on the `CarModel` table. All the data in the column will be lost.
  - You are about to drop the `CarBrand` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[categoryId,name]` on the table `CarModel` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `categoryId` to the `CarModel` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "CategoryAttributeReferenceSource_new" AS ENUM ('GOVERNORATE', 'CITY', 'REGION', 'CATEGORY', 'STORE_CATEGORY', 'CAR_MODEL');
ALTER TABLE "CategoryAttribute" ALTER COLUMN "referenceSource" TYPE "CategoryAttributeReferenceSource_new" USING ("referenceSource"::text::"CategoryAttributeReferenceSource_new");
ALTER TYPE "CategoryAttributeReferenceSource" RENAME TO "CategoryAttributeReferenceSource_old";
ALTER TYPE "CategoryAttributeReferenceSource_new" RENAME TO "CategoryAttributeReferenceSource";
DROP TYPE "public"."CategoryAttributeReferenceSource_old";
COMMIT;

-- DropForeignKey
ALTER TABLE "CarModel" DROP CONSTRAINT "CarModel_brandId_fkey";

-- DropIndex
DROP INDEX "CarModel_name_key";

-- AlterTable
ALTER TABLE "CarModel" DROP COLUMN "brandId",
ADD COLUMN     "categoryId" TEXT NOT NULL;

-- DropTable
DROP TABLE "CarBrand";

-- CreateIndex
CREATE INDEX "CarModel_categoryId_idx" ON "CarModel"("categoryId");

-- CreateIndex
CREATE UNIQUE INDEX "CarModel_categoryId_name_key" ON "CarModel"("categoryId", "name");

-- AddForeignKey
ALTER TABLE "CarModel" ADD CONSTRAINT "CarModel_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE CASCADE ON UPDATE CASCADE;
