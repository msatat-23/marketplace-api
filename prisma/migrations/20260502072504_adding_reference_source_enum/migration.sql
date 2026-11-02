/*
  Warnings:

  - You are about to drop the column `referenceTable` on the `CategoryAttribute` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "CategoryAttributeReferenceSource" AS ENUM ('GOVERNORATE', 'CITY', 'REGION');

-- AlterTable
ALTER TABLE "CategoryAttribute" DROP COLUMN "referenceTable",
ADD COLUMN     "referenceSource" "CategoryAttributeReferenceSource";
