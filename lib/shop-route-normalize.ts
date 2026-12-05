import { slugify } from "@/types/offers";

export function normalizeRouteSegment(value: string | null | undefined) {
  return slugify(value?.trim() ?? "");
}

export function buildShopPath(chain: Array<string | null | undefined>) {
  return `/shop/${chain
    .filter(Boolean)
    .map((segment) => normalizeRouteSegment(segment))
    .join("/")}`;
}

export function routeSegmentCandidates(segment: string) {
  const raw = segment.trim();
  return {
    normalized: normalizeRouteSegment(raw),
    raw,
    withSpaces: raw.replace(/-/g, " ").trim(),
  };
}
