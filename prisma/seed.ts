// prisma/seed.ts
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

async function main() {
  const password = await bcrypt.hash("password123", 10);
    
  interface SeedUser {
    email: string;
    name: string;
    role: UserRole; // Use the exact Enum type from Prisma
    }
  const users: SeedUser[] = [
    { email: "superadmin@test.com", name: "Super Admin", role: UserRole.SUPER_ADMIN },
    { email: "admin@test.com", name: "Admin User", role: UserRole.ADMIN },
    { email: "user@test.com", name: "Regular User", role: UserRole.USER },
  ];

  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        email: u.email,
        name: u.name,
        password: password,
        role: u.role,
      },
    });
  }
  console.log("✅ Seeded: Super Admin, Admin, and User created.");

  // --- Categories, Subcategories, Brands, Products ---
  const slugify = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

  // // Define hierarchical categories and leaf subcategories
  // const categoriesData = [
  //   {
  //     name: "Makeup",
  //     slug: "makeup",
  //     subGroups: [
  //       { name: "Face", children: ["Primer","Foundation","Concealer","Compact Powder","Loose Powder","TL Powder","Baking Powder","BB Cream","CC Cream","Cushion Foundation","Contour","Blush","Highlighter"] },
  //       { name: "Prep & Finish", children: ["Strobe Cream","Magic Drops","Makeup Toner","Hydrating Spray","Moisturiser","Setting Spray","Makeup Fixer"] },
  //       { name: "Eyes", children: ["Eyeshadow Palette","Glitter Pigments","Kajal","Eyeliner","Mascara","Brow Pencil","Brow Gel"] },
  //       { name: "Lips", children: ["Lipstick","Liquid Lipstick","Lip Gloss","Lip Liner","Lip Tint","Lipstick Palette"] },
  //       { name: "Professional Makeup", children: ["HD Foundation","Airbrush Makeup","Bridal Makeup Products","Professional Palettes"] },
  //     ],
  //   },
  //   {
  //     name: "Skin Care",
  //     slug: "skin-care",
  //     subGroups: [
  //       { name: "General", children: ["Face Wash","Cleansing Balm","Micellar Water","Moisturiser","Sunscreen","Serums","Face Oils","D-Tan Products","Professional Facial Kits","Facial Bleach","Face Packs","Chemical Peels","Acne Treatment","Pigmentation Treatment"] },
  //     ],
  //   },
  //   {
  //     name: "Hair Care",
  //     slug: "hair-care",
  //     subGroups: [
  //       { name: "Shampoo & Conditioner", children: ["Daily Shampoo","Professional Shampoo","Anti Dandruff Shampoo","Conditioner","Deep Conditioner"] },
  //       { name: "Hair Styling", children: ["Hair Spray","Hair Gel","Hair Wax","Hair Cream","Hair Mask","Hair Spa","Hair Serum","Hair Oil"] },
  //       { name: "Treatment", children: ["Keratin Treatment","Hair Smoothening Treatment","Hair Botox","Scalp Treatment"] },
  //       { name: "Color", children: ["Professional Hair Color","Developers","Bleach","Toners"] },
  //     ],
  //   },
  //   {
  //     name: "Nails",
  //     slug: "nails",
  //     subGroups: [
  //       { name: "Polish", children: ["Regular Nail Polish","Gel Nail Polish","Matte Nail Polish"] },
  //       { name: "Professional Gel System", children: ["Base Coat","Top Coat","Builder Gel","Poly Gel","Acrylic Gel"] },
  //       { name: "Extensions", children: ["Nail Forms","Dual Forms","Soft Gel Tips","Nail Glue"] },
  //       { name: "Art", children: ["Rhinestones","Chrome Powder","Nail Stickers","Nail Brushes"] },
  //       { name: "Machines", children: ["Nail Drill","UV Lamp","LED Lamp"] },
  //     ],
  //   },
  // ];

  // // Upsert a sample brand to attach to products
  // const sampleBrand = await prisma.brand.upsert({
  //   where: { name: "Glowvia Sample" },
  //   update: {},
  //   create: {
  //     name: "Glowvia Sample",
  //     slug: "glowvia-sample",
  //     logo: "/products/placeholder.png",
  //   },
  // });

  // // Create categories, subcategories and leaf children
  // for (const cat of categoriesData) {
  //   const category = await prisma.category.upsert({
  //     where: { name: cat.name },
  //     update: {},
  //     create: {
  //       name: cat.name,
  //       slug: cat.slug,
  //     },
  //   });

  //   for (const group of cat.subGroups) {
  //     const parentSlug = slugify(`${category.slug}-${group.name}`);
  //     const parent = await prisma.subCategory.upsert({
  //       where: { slug: parentSlug },
  //       update: {},
  //       create: {
  //         name: group.name,
  //         slug: parentSlug,
  //         categoryId: category.id,
  //       },
  //     });

  //     for (const childName of group.children) {
  //       const childSlug = slugify(`${parentSlug}-${childName}`);
  //       const child = await prisma.subCategory.upsert({
  //         where: { slug: childSlug },
  //         update: {},
  //         create: {
  //           name: childName,
  //           slug: childSlug,
  //           categoryId: category.id,
  //           parentId: parent.id,
  //         },
  //       });

  //       // Create one sample product per leaf child
  //       let product = await prisma.product.findFirst({ where: { name: `${child.name} Sample ${sampleBrand.name}` } });
  //       if (!product) {
  //         product = await prisma.product.create({
  //           data: {
  //             name: `${child.name} Sample ${sampleBrand.name}`,
  //             description: `Sample product for ${child.name}`,
  //             unit: "50ml",
  //             shades: [],
  //             price: Math.round((100 + Math.random() * 900) * 100) / 100,
  //             originalPrice: Math.round((120 + Math.random() * 1000) * 100) / 100,
  //             discount: 0,
  //             stockCount: 100,
  //             rating: 4.2,
  //             image: "/products/placeholder.png",
  //             images: ["/products/placeholder.png"],
  //             isNew: true,
  //             isTool: false,
  //             salesCount: 0,
  //             howToUse: `Use as directed for ${child.name}`,
  //             benefits: ["Sample benefit"],
  //             concerns: child.name.toLowerCase().includes("acne") ? ["acne"] : [],
  //             skinTypes: child.name.toLowerCase().includes("dry") ? ["dry"] : [],
  //             hairTypes: [],
  //             categoryId: category.id,
  //             subCategoryId: child.id,
  //             brandId: sampleBrand.id,
  //           },
  //         });
  //       }

  //       // Add two variants per product
  //       await prisma.productVariant.upsert({
  //         where: { id: `${product.id}-v1` },
  //         update: {},
  //         create: {
  //           id: `${product.id}-v1`,
  //           productId: product.id,
  //           label: "50ml",
  //           value: 50,
  //           unit: "ml",
  //           price: product.price,
  //           originalPrice: product.originalPrice,
  //           stockCount: 50,
  //           isDefault: true,
  //           order: 0,
  //         },
  //       });

  //       await prisma.productVariant.upsert({
  //         where: { id: `${product.id}-v2` },
  //         update: {},
  //         create: {
  //           id: `${product.id}-v2`,
  //           productId: product.id,
  //           label: "100ml",
  //           value: 100,
  //           unit: "ml",
  //           price: Math.round((product.price * 1.8) * 100) / 100,
  //           originalPrice: Math.round((product.originalPrice * 1.8) * 100) / 100,
  //           stockCount: 30,
  //           isDefault: false,
  //           order: 1,
  //         },
  //       });
  //     }
  //   }
  // }

  console.log("✅ Seeded categories, subcategories, sample brand and products (with variants).");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });