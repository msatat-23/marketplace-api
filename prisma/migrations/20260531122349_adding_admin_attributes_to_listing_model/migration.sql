-- AlterTable
ALTER TABLE "Listing" ADD COLUMN     "adminNotes" TEXT,
ADD COLUMN     "approvedAt" TIMESTAMP(3),
ADD COLUMN     "rejectionReason" TEXT,
ADD COLUMN     "reviewedAt" TIMESTAMP(3),
ADD COLUMN     "reviewedByAdminId" TEXT;

-- CreateIndex
CREATE INDEX "Listing_sellerType_idx" ON "Listing"("sellerType");

-- CreateIndex
CREATE INDEX "Listing_sellerType_status_idx" ON "Listing"("sellerType", "status");
