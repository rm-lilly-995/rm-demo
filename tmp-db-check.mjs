import fs from "fs";
import { PrismaClient } from "@prisma/client";
const env = fs.readFileSync(".env","utf8")
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter(Boolean)
  .reduce((acc, line) => {
    const m = line.match(/^DATABASE_URL=(.*)$/);
    if (m) acc.DATABASE_URL = m[1].replace(/^"|"$/g, "");
    return acc;
  }, {});
if (!env.DATABASE_URL) {
  console.error("DATABASE_URL missing");
  process.exit(1);
}
process.env.DATABASE_URL = env.DATABASE_URL;
const prisma = new PrismaClient();
const brand = await prisma.brand.findFirst({
  where: {
    OR: [
      { slug: "lakme" },
      { name: { equals: "Lakme", mode: "insensitive" } },
    ],
  },
});
const category = await prisma.category.findFirst({
  where: {
    OR: [
      { slug: "makeup" },
      { name: { equals: "Makeup", mode: "insensitive" } },
    ],
  },
});
const subCategory = await prisma.subCategory.findFirst({
  where: {
    OR: [
      { slug: "makeup" },
      { name: { equals: "Makeup", mode: "insensitive" } },
    ],
  },
});
console.log("brand", JSON.stringify(brand, null, 2));
console.log("category", JSON.stringify(category, null, 2));
console.log("subCategory", JSON.stringify(subCategory, null, 2));
await prisma.$disconnect();
