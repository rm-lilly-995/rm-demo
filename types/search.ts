// @/types/search.ts
export interface SearchProduct {
  id: string;
  name: string;
  image: string;
  price: number;
  discount: number | null;
  salesCount?: number;
  rating?: number;
  brand: { name: string } | null;
  // Add these as optional so the compiler doesn't complain 
  // when ProductCard receives them
  description?: string | null;
  category?: { name: string };
  originalPrice?: number;
  unit?: string | null;
  shades?: string[];
  isDealOfTheDay?: boolean;
}

export interface SearchBrandSuggestion {
  id: string;
  name: string;
  slug: string | null;   // ← was: string
  logo?: string | null;
}

export interface SearchCategorySuggestion {
  id: string;
  name: string;
  slug?: string | null;
}

export interface SearchSuggestionPayload {
  brands: SearchBrandSuggestion[];
  categories: SearchCategorySuggestion[];
  products: SearchProduct[];
}