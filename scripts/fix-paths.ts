// scripts/fix-paths.ts
import { prisma } from "@/lib/prisma";

const sliders = await prisma.heroSlider.findMany();
for (const s of sliders) {
  if (s.image?.includes("public")) {
    const fixed = s.image.replace(/^public[/\\]/, "/").replace(/\\/g, "/");
    await prisma.heroSlider.update({ where: { id: s.id }, data: { image: fixed } });
    console.log(`Fixed: ${s.image} → ${fixed}`);
  }
}
await prisma.$disconnect();