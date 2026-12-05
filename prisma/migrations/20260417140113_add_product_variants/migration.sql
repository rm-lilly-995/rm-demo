-- AlterTable
ALTER TABLE "ProductVariant" ADD COLUMN     "discount" INTEGER NOT NULL DEFAULT 0;

-- CreateIndex
CREATE INDEX "Product_categoryId_idx" ON "Product"("categoryId");

-- CreateIndex
CREATE INDEX "Product_subCategoryId_idx" ON "Product"("subCategoryId");

-- CreateIndex
CREATE INDEX "Product_brandId_idx" ON "Product"("brandId");

-- CreateIndex
CREATE INDEX "Product_isTool_idx" ON "Product"("isTool");

-- CreateIndex
CREATE INDEX "Product_isDealOfTheDay_idx" ON "Product"("isDealOfTheDay");

-- CreateIndex
CREATE INDEX "ProductVariant_productId_idx" ON "ProductVariant"("productId");

-- CreateIndex
CREATE INDEX "ProductVariant_isDefault_idx" ON "ProductVariant"("isDefault");
