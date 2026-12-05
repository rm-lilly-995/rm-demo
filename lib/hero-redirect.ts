export interface HeroRedirectSelection {
  brandId?: string | null;
  categoryId?: string | null;
  subCategoryId?: string | null;
}

export interface HeroRedirectRouteOptions {
  categorySlug?: string | null;
  subCategorySlug?: string | null;
}

export function buildHeroRedirectLink(
  selection: HeroRedirectSelection,
  options: HeroRedirectRouteOptions = {}
) {
  const params = new URLSearchParams();

  if (selection.brandId) params.set("brand", selection.brandId);
  if (selection.categoryId) params.set("category", selection.categoryId);
  if (selection.subCategoryId) params.set("sub", selection.subCategoryId);

  const basePath = options.categorySlug
    ? `/shop/${encodeURIComponent(options.categorySlug)}`
    : "/shop";

  const queryString = params.toString();
  return queryString ? `${basePath}?${queryString}` : basePath;
}

export function parseHeroRedirectLink(link?: string | null): HeroRedirectSelection {
  if (!link) return {};

  try {
    const parsed = new URL(link, "http://localhost");
    return {
      brandId: parsed.searchParams.get("brand") || undefined,
      categoryId: parsed.searchParams.get("category") || undefined,
      subCategoryId: parsed.searchParams.get("sub") || undefined,
    };
  } catch {
    return {};
  }
}
