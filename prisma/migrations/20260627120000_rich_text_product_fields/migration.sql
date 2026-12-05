-- Convert benefits from TEXT[] to rich text HTML, add ingredients field

ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "ingredients" TEXT;

ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "benefits_text" TEXT;

UPDATE "Product"
SET "benefits_text" = (
  SELECT '<ul>' || string_agg('<li>' || replace(elem, '<', '&lt;') || '</li>', '') || '</ul>'
  FROM unnest("benefits") AS elem
)
WHERE "benefits" IS NOT NULL AND cardinality("benefits") > 0;

ALTER TABLE "Product" DROP COLUMN "benefits";
ALTER TABLE "Product" ADD COLUMN "benefits" TEXT;
UPDATE "Product" SET "benefits" = "benefits_text";
ALTER TABLE "Product" DROP COLUMN "benefits_text";
