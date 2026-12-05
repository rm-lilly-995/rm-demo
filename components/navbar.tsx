import { auth } from "@/lib/auth";
import NavbarClient from "./NavbarClient";
import { Session } from "next-auth";
import { prisma } from "@/lib/prisma";

type NavbarTreeItem = {
  id: string;
  name: string;
  order?: number | null;
  children?: NavbarTreeItem[];
};

type NavbarCategory = {
  id: string;
  name: string;
  order?: number | null;
  subCategories: NavbarTreeItem[];
};

type NavbarBrand = {
  id: string;
  name: string;
  slug: string | null;
  logo: string | null;
};

type TrendingProduct = {
  id: string;
  name: string;
  price: number;
  image: string;
};

async function getTrendingProducts(): Promise<TrendingProduct[]> {
  try {
    const products = await prisma.product.findMany({
      where: {
        price: { gt: 100 },
      },
      select: {
        id: true,
        name: true,
        price: true,
        image: true,
      },
      take: 4,
      orderBy: { salesCount: "desc" },
    });
    return products;
  } catch (error) {
    console.error("Trending products fetch failed:", error);
    return [];
  }
}

export default async function Navbar() {
  const session: Session | null = await auth();

  let categories: NavbarCategory[] = [];
  let brands: NavbarBrand[] = [];
  let trendingProducts: TrendingProduct[] = [];

  try {
    const [categoryData, brandData] = await Promise.all([
      prisma.category.findMany({
        where: { isActive: true },
        select: {
          id: true,
          name: true,
          subCategories: {
            where: { parentId: null },
            select: {
              id: true,
              name: true,
              children: {
                select: {
                  id: true,
                  name: true,
                  children: {
                    select: {
                      id: true,
                      name: true,
                    },
                  },
                },
              },
            },
          },
        },
        orderBy: { name: "asc" },
        take: 20,
      }),
      prisma.brand.findMany({
        take: 20,
        orderBy: { name: "asc" },
      }),
    ]);

    categories = categoryData as NavbarCategory[];
    brands = brandData as NavbarBrand[];
    trendingProducts = await getTrendingProducts();
  } catch (error) {
    console.error("Navbar data fetch failed:", error);
  }

  type CategoryTreeItem = {
    id: string;
    name: string;
    order?: number | null;
    subCategories?: CategoryTreeItem[];
    children?: CategoryTreeItem[];
  };

  const sortByOrderAndName = (a: CategoryTreeItem, b: CategoryTreeItem) => {
    const ao = a?.order ?? 0;
    const bo = b?.order ?? 0;
    if (ao !== bo) return ao - bo;
    return String(a?.name ?? "").localeCompare(String(b?.name ?? ""));
  };

  const normalizedCategories = categories.map((c) => ({
    ...c,
    subCategories: (c.subCategories || [])
      .slice()
      .sort(sortByOrderAndName)
      .map((s) => ({
        ...s,
        children: (s.children || [])
          .slice()
          .sort(sortByOrderAndName)
          .map((ss) => ({
            ...ss,
            children: (ss.children || []).slice().sort(sortByOrderAndName),
          })),
      })),
  }));

  return (
    <NavbarClient
      session={session}
      categories={normalizedCategories}
      brands={brands}
      trendingProducts={trendingProducts}
    />
  );
}