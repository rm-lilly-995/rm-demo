// app/brands/[slug]/types.ts

export type BrandCategory = {
  id: string
  name: string
  _count: { products: number }
}

export type BrandProduct = {
  id: string
  name: string
  description: string | null
  unit: string | null
  price: number
  originalPrice: number
  discount: number | null
  image: string
  images: string[]
  rating: number
  isNew: boolean
  isTool: boolean
  stockCount: number
  salesCount: number
  shades: string[]
  benefits: string | null
  ingredients: string | null
  category: { id: string; name: string; slug: string | null }
  brand: { id: string; name: string; slug: string | null; logo: string | null }
}

export type BrandPageData = {
  id: string
  name: string
  slug: string | null
  logo: string | null
  offerImage: string | null
  offerText: string | null
  offerColor: string | null
  createdAt: Date
  categories: BrandCategory[]
  products: BrandProduct[]
}