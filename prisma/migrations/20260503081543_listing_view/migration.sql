/*
  Warnings:

  - A unique constraint covering the columns `[name]` on the table `Governorate` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[refreshTokenHash]` on the table `Session` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateTable
CREATE TABLE "ListingView" (
    "id" TEXT NOT NULL,
    "listingId" TEXT NOT NULL,
    "userId" TEXT,
    "ipAddress" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ListingView_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Follow" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "storeId" TEXT NOT NULL,

    CONSTRAINT "Follow_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ListingView_listingId_idx" ON "ListingView"("listingId");

-- CreateIndex
CREATE INDEX "ListingView_userId_idx" ON "ListingView"("userId");

-- CreateIndex
CREATE INDEX "ListingView_ipAddress_idx" ON "ListingView"("ipAddress");

-- CreateIndex
CREATE INDEX "ListingView_listingId_userId_idx" ON "ListingView"("listingId", "userId");

-- CreateIndex
CREATE INDEX "ListingView_listingId_createdAt_idx" ON "ListingView"("listingId", "createdAt");

-- CreateIndex
CREATE INDEX "Follow_userId_idx" ON "Follow"("userId");

-- CreateIndex
CREATE INDEX "Follow_storeId_idx" ON "Follow"("storeId");

-- CreateIndex
CREATE INDEX "Follow_userId_storeId_idx" ON "Follow"("userId", "storeId");

-- CreateIndex
CREATE UNIQUE INDEX "Follow_userId_storeId_key" ON "Follow"("userId", "storeId");

-- CreateIndex
CREATE INDEX "Category_parentId_idx" ON "Category"("parentId");

-- CreateIndex
CREATE INDEX "Category_isActive_idx" ON "Category"("isActive");

-- CreateIndex
CREATE INDEX "Category_parentId_sortOrder_idx" ON "Category"("parentId", "sortOrder");

-- CreateIndex
CREATE INDEX "CategoryAttribute_categoryId_idx" ON "CategoryAttribute"("categoryId");

-- CreateIndex
CREATE INDEX "CategoryAttribute_storeCategoryId_idx" ON "CategoryAttribute"("storeCategoryId");

-- CreateIndex
CREATE INDEX "CategoryAttribute_categoryId_isActive_idx" ON "CategoryAttribute"("categoryId", "isActive");

-- CreateIndex
CREATE INDEX "CategoryAttribute_storeCategoryId_isActive_idx" ON "CategoryAttribute"("storeCategoryId", "isActive");

-- CreateIndex
CREATE INDEX "CategoryAttribute_categoryId_isFilterable_idx" ON "CategoryAttribute"("categoryId", "isFilterable");

-- CreateIndex
CREATE INDEX "CategoryAttribute_storeCategoryId_isFilterable_idx" ON "CategoryAttribute"("storeCategoryId", "isFilterable");

-- CreateIndex
CREATE INDEX "CategoryAttribute_dependsOnAttrId_idx" ON "CategoryAttribute"("dependsOnAttrId");

-- CreateIndex
CREATE INDEX "CategoryAttributeOption_attributeId_idx" ON "CategoryAttributeOption"("attributeId");

-- CreateIndex
CREATE INDEX "CategoryAttributeOption_attributeId_isActive_idx" ON "CategoryAttributeOption"("attributeId", "isActive");

-- CreateIndex
CREATE INDEX "City_governorateId_idx" ON "City"("governorateId");

-- CreateIndex
CREATE INDEX "City_governorateId_sortOrder_idx" ON "City"("governorateId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "Governorate_name_key" ON "Governorate"("name");

-- CreateIndex
CREATE INDEX "Governorate_sortOrder_idx" ON "Governorate"("sortOrder");

-- CreateIndex
CREATE INDEX "Listing_categoryId_idx" ON "Listing"("categoryId");

-- CreateIndex
CREATE INDEX "Listing_status_idx" ON "Listing"("status");

-- CreateIndex
CREATE INDEX "Listing_categoryId_status_idx" ON "Listing"("categoryId", "status");

-- CreateIndex
CREATE INDEX "Listing_userId_idx" ON "Listing"("userId");

-- CreateIndex
CREATE INDEX "Listing_storeId_idx" ON "Listing"("storeId");

-- CreateIndex
CREATE INDEX "Listing_isFeatured_status_idx" ON "Listing"("isFeatured", "status");

-- CreateIndex
CREATE INDEX "Listing_status_price_idx" ON "Listing"("status", "price");

-- CreateIndex
CREATE INDEX "Listing_status_createdAt_idx" ON "Listing"("status", "createdAt");

-- CreateIndex
CREATE INDEX "Listing_storeCategoryId_idx" ON "Listing"("storeCategoryId");

-- CreateIndex
CREATE INDEX "ListingAttributeValue_listingId_idx" ON "ListingAttributeValue"("listingId");

-- CreateIndex
CREATE INDEX "ListingAttributeValue_categoryAttributeId_idx" ON "ListingAttributeValue"("categoryAttributeId");

-- CreateIndex
CREATE INDEX "ListingAttributeValue_optionId_idx" ON "ListingAttributeValue"("optionId");

-- CreateIndex
CREATE INDEX "ListingAttributeValue_listingId_categoryAttributeId_idx" ON "ListingAttributeValue"("listingId", "categoryAttributeId");

-- CreateIndex
CREATE INDEX "ListingAttributeValue_categoryAttributeId_optionId_idx" ON "ListingAttributeValue"("categoryAttributeId", "optionId");

-- CreateIndex
CREATE INDEX "ListingAttributeValueOption_optionId_idx" ON "ListingAttributeValueOption"("optionId");

-- CreateIndex
CREATE INDEX "ListingImage_listingId_idx" ON "ListingImage"("listingId");

-- CreateIndex
CREATE INDEX "ListingImage_listingId_sortOrder_idx" ON "ListingImage"("listingId", "sortOrder");

-- CreateIndex
CREATE INDEX "ListingImage_listingId_isCover_idx" ON "ListingImage"("listingId", "isCover");

-- CreateIndex
CREATE INDEX "PhoneChangeRequest_userId_idx" ON "PhoneChangeRequest"("userId");

-- CreateIndex
CREATE INDEX "PhoneVerificationCode_userId_idx" ON "PhoneVerificationCode"("userId");

-- CreateIndex
CREATE INDEX "Region_cityId_idx" ON "Region"("cityId");

-- CreateIndex
CREATE INDEX "Session_userId_idx" ON "Session"("userId");

-- CreateIndex
CREATE INDEX "Session_expiresAt_idx" ON "Session"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "Session_refreshTokenHash_key" ON "Session"("refreshTokenHash");

-- CreateIndex
CREATE INDEX "Store_userId_idx" ON "Store"("userId");

-- CreateIndex
CREATE INDEX "Store_cityId_idx" ON "Store"("cityId");

-- CreateIndex
CREATE INDEX "Store_cityId_status_idx" ON "Store"("cityId", "status");

-- CreateIndex
CREATE INDEX "Store_status_createdAt_idx" ON "Store"("status", "createdAt");

-- CreateIndex
CREATE INDEX "StoreApplication_cityId_idx" ON "StoreApplication"("cityId");

-- CreateIndex
CREATE INDEX "StoreApplication_status_idx" ON "StoreApplication"("status");

-- CreateIndex
CREATE INDEX "StoreApplication_createdAt_idx" ON "StoreApplication"("createdAt");

-- CreateIndex
CREATE INDEX "StoreApplication_cityId_status_idx" ON "StoreApplication"("cityId", "status");

-- CreateIndex
CREATE INDEX "StoreApplication_status_createdAt_idx" ON "StoreApplication"("status", "createdAt");

-- CreateIndex
CREATE INDEX "StoreCategory_parentId_idx" ON "StoreCategory"("parentId");

-- CreateIndex
CREATE INDEX "StoreCategory_isActive_idx" ON "StoreCategory"("isActive");

-- CreateIndex
CREATE INDEX "StoreCategory_parentId_sortOrder_idx" ON "StoreCategory"("parentId", "sortOrder");

-- CreateIndex
CREATE INDEX "User_cityId_idx" ON "User"("cityId");

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");

-- CreateIndex
CREATE INDEX "User_status_idx" ON "User"("status");

-- CreateIndex
CREATE INDEX "User_createdAt_idx" ON "User"("createdAt");

-- CreateIndex
CREATE INDEX "User_lastLoginAt_idx" ON "User"("lastLoginAt");

-- CreateIndex
CREATE INDEX "User_status_role_idx" ON "User"("status", "role");

-- CreateIndex
CREATE INDEX "User_cityId_status_idx" ON "User"("cityId", "status");

-- AddForeignKey
ALTER TABLE "ListingView" ADD CONSTRAINT "ListingView_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES "Listing"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ListingView" ADD CONSTRAINT "ListingView_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Follow" ADD CONSTRAINT "Follow_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Follow" ADD CONSTRAINT "Follow_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE CASCADE ON UPDATE CASCADE;
