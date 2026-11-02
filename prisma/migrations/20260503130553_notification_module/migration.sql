-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('ACCOUNT_CREATED', 'PHONE_VERIFIED', 'EMAIL_VERIFIED', 'PHONE_CHANGED', 'EMAIL_CHANGED', 'LISTING_SUBMITTED', 'LISTING_PUBLISHED', 'LISTING_REJECTED', 'LISTING_SUSPENDED', 'LISTING_SOLD_OUT', 'STORE_APPLICATION_SUBMITTED', 'STORE_APPLICATION_APPROVED', 'STORE_APPLICATION_REJECTED', 'STORE_APPLICATION_NEEDS_CHANGES', 'STORE_PENDING', 'STORE_CREATED', 'STORE_SUSPENDED', 'STORE_DELETED', 'STORE_SUSPENDED_BY_ADMIN');

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" "NotificationType" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "data" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Notification_userId_idx" ON "Notification"("userId");

-- CreateIndex
CREATE INDEX "Notification_userId_isRead_idx" ON "Notification"("userId", "isRead");

-- CreateIndex
CREATE INDEX "Notification_userId_createdAt_idx" ON "Notification"("userId", "createdAt");

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
