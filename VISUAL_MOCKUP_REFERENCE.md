# 📱 Visual Mockup - What You'll See

## Desktop Experience

### Page: `/shop/makeup/face`

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           GLOWVIA NAVBAR                                   │
│  G LOWVIA    [Search]    Categories  Brands   [Wishlist]  [Cart]  [Account] │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ Shop > Makeup > Face                                                        │
│                                                                              │
│ Face                                                                         │
│ All Face products from Makeup                                               │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────┬──────────────────────────────────────────────┐
│                              │                                              │
│  SIDEBAR FILTER              │       PRODUCTS (80 items)                   │
│  (sticky on scroll)          │                                              │
│                              │  ┌──────────┬──────────┬──────────┐          │
│  ┌──────────────────────┐    │  │  Product │  Product │  Product │          │
│  │ ✓ View All Makeup    │    │  │    1     │    2     │    3     │          │
│  └──────────────────────┘    │  │          │          │          │          │
│                              │  │  $299    │  $349    │  $399    │          │
│  [ACTIVE - PINK BG]          │  └──────────┴──────────┴──────────┘          │
│  Face                        │                                              │
│                              │  ┌──────────┬──────────┬──────────┐          │
│  [NESTED - WHEN EXPANDED]    │  │  Product │  Product │  Product │          │
│  ├─ Primer (clickable)       │  │    4     │    5     │    6     │          │
│  │  Pink tinted for active   │  │          │          │          │          │
│  ├─ Foundation              │  │  $325    │  $299    │  $375    │          │
│  ├─ Concealer               │  └──────────┴──────────┴──────────┘          │
│  └─ BB Cream                │                                              │
│                              │  [Load More / Pagination]                   │
│  Lips                        │                                              │
│  ├─ Lipstick                │                                              │
│  ├─ Lip Gloss               │                                              │
│  └─ Lip Liner               │                                              │
│                              │                                              │
│  Eyes                        │                                              │
│  ├─ Eyeshadow               │                                              │
│  ├─ Eyeliner                │                                              │
│  └─ Mascara                 │                                              │
│                              │                                              │
│  Nails                       │                                              │
│  ├─ Nail Polish             │                                              │
│  └─ Nail Art                │                                              │
│                              │                                              │
└──────────────────────────────┴──────────────────────────────────────────────┘

Sidebar width: 25% (lg:col-span-1)
Product grid: 75% (lg:col-span-3)
Product columns: 4 on desktop, 3 on tablet, 1-2 on mobile
```

---

## Mobile Experience

### Page: `/shop/makeup/face` (Mobile)

```
┌───────────────────────────────────────────┐
│  ☰  GLOWVIA      [Search]    ♥  🛍️  👤   │
└───────────────────────────────────────────┘

┌───────────────────────────────────────────┐
│ Shop > Makeup > Face                      │
│                                            │
│ Face                                       │
│ All Face products from Makeup              │
└───────────────────────────────────────────┘

┌───────────────────────────────────────────┐
│      SIDEBAR FILTER (Full Width)          │
│                                            │
│  ┌─────────────────────────────────────┐  │
│  │ ✓ View All Makeup                   │  │
│  └─────────────────────────────────────┘  │
│                                            │
│  ● Face [PINK BG - ACTIVE]                │
│    ├─ Primer                              │
│    ├─ Foundation                          │
│    ├─ Concealer                           │
│    └─ BB Cream                            │
│                                            │
│  ● Lips                                    │
│    ├─ Lipstick                            │
│    ├─ Lip Gloss                           │
│    └─ Lip Liner                           │
│                                            │
│  ● Eyes                                    │
│    ├─ Eyeshadow                           │
│    ├─ Eyeliner                            │
│    └─ Mascara                             │
│                                            │
│  ● Nails                                   │
│    ├─ Nail Polish                         │
│    └─ Nail Art                            │
│                                            │
└───────────────────────────────────────────┘

┌───────────────────────────────────────────┐
│      PRODUCTS (80 items)                  │
│                                            │
│  ┌─────────────────────────────────────┐  │
│  │         Product 1                   │  │
│  │         [Image]                     │  │
│  │                                     │  │
│  │      MAC Face & Body               │  │
│  │          $299                       │  │
│  └─────────────────────────────────────┘  │
│                                            │
│  ┌─────────────────────────────────────┐  │
│  │         Product 2                   │  │
│  │         [Image]                     │  │
│  │                                     │  │
│  │      Urban Decay All Nighter        │  │
│  │          $349                       │  │
│  └─────────────────────────────────────┘  │
│                                            │
│  ┌─────────────────────────────────────┐  │
│  │         Product 3                   │  │
│  │         [Image]                     │  │
│  │                                     │  │
│  │      NARS All Day Luminous          │  │
│  │          $399                       │  │
│  └─────────────────────────────────────┘  │
│                                            │
│  [Load More]                               │
│                                            │
└───────────────────────────────────────────┘
```

---

## Menu Interactions

### Desktop Menu - Click on Category

```
NavBar → Hover "Makeup"
                ↓
┌─────────────────────────────────────┐
│  DESKTOP MENU (CategoryTreeV2)      │
│                                     │
│  Makeup [Header]                    │
│  ├─ ✓ Complete Makeup Collection    │ ← Pink link, clickable
│  │                                  │
│  ├─ Face                            │
│  │ ├─ ✓ Complete Face Collection    │
│  │ ├─ Primer                        │
│  │ ├─ Foundation                    │
│  │ ├─ Concealer                     │
│  │ └─ BB Cream                      │
│  │                                  │
│  ├─ Lips                            │
│  │ ├─ ✓ Complete Lips Collection    │
│  │ ├─ Lipstick                      │
│  │ ├─ Lip Gloss                     │
│  │ └─ Lip Liner                     │
│  │                                  │
│  └─ Eyes                            │
│    ├─ ✓ Complete Eyes Collection    │
│    ├─ Eyeshadow                     │
│    ├─ Eyeliner                      │
│    └─ Mascara                       │
│                                     │
└─────────────────────────────────────┘
     ↓ Click "Face"
Navigate to /shop/makeup/face
```

### Mobile Menu - Accordion

```
Hamburger ☰
    ↓
┌──────────────────────────────────┐
│ CATEGORIES | Brands              │
│                                  │
│ ┌── Makeup ─────────────────┐    │
│ │ ▼ Tap to expand           │    │
│ │                           │    │
│ │ ├─ ✓ Complete Makeup      │ ← Tap
│ │ │   Collection            │
│ │ │                         │
│ │ ├─ Face                   │    │
│ │ │ ├─ Primer               │    │
│ │ │ ├─ Foundation           │    │
│ │ │ ├─ Concealer            │    │
│ │ │ └─ BB Cream             │    │
│ │ │                         │    │
│ │ ├─ Lips                   │    │
│ │ │ ├─ Lipstick             │    │
│ │ │ ├─ Lip Gloss            │    │
│ │ │ └─ Lip Liner            │    │
│ │ │                         │    │
│ │ └─ Eyes                   │    │
│ │   ├─ Eyeshadow            │    │
│ │   ├─ Eyeliner             │    │
│ │   └─ Mascara              │    │
│ └───────────────────────────┘    │
│                                  │
│ ┌── Hair ───────────────────┐    │
│ │ ▶ Tap to expand           │    │
│ └───────────────────────────┘    │
│                                  │
│ ┌── Skincare ───────────────┐    │
│ │ ▶ Tap to expand           │    │
│ └───────────────────────────┘    │
│                                  │
└──────────────────────────────────┘
        ↓ Tap "Face"
      Sheet closes
Navigate to /shop/makeup/face
```

---

## Sidebar Active State Examples

### When on `/shop/makeup`
```
Sidebar:
  ✓ View All Makeup [PINK - ACTIVE]
  
  Face
  ├─ Primer
  ├─ Foundation
  └─ Concealer
  
  Lips
  └─ Lipstick
  
  Eyes
  └─ Eyeshadow
```

### When on `/shop/makeup/face`
```
Sidebar:
  ✓ View All Makeup
  
  ● Face [PINK - ACTIVE]
  ├─ Primer
  ├─ Foundation  
  ├─ Concealer
  └─ BB Cream
  
  Lips
  └─ Lipstick
  
  Eyes
  └─ Eyeshadow
```

### When on `/shop/makeup/face/primer`
```
Sidebar:
  ✓ View All Makeup
  
  ● Face [EXPANDED]
  ├─ Primer [PINK NESTED - ACTIVE]
  ├─ Foundation  
  ├─ Concealer
  └─ BB Cream
  
  Lips
  └─ Lipstick
  
  Eyes
  └─ Eyeshadow
```

---

## Color Scheme

### Active States
```
Level 1 Active (Face):
  Background: bg-pink-600
  Text: text-white
  Font: font-semibold
  Example: "Face" when on /shop/makeup/face

Level 2 Active (Primer under Face):
  Background: bg-pink-100
  Text: text-pink-700
  Font: font-semibold
  Example: "Primer" when on /shop/makeup/face/primer
  Indentation: ml-3 (margin-left)

Inactive:
  Text: text-slate-700
  Hover: hover:bg-pink-50 hover:text-pink-600
  Example: "Lips" when not on lips page
```

---

## Interaction Patterns

### Pattern 1: Explore by Clicking Menu
```
1. Hover "Makeup" (desktop) or Tap hamburger (mobile)
2. See expanded menu with all subcategories
3. Click "✓ Complete Makeup Collection" → View all makeup products
4. Click "Face" → View face + all nested products
5. Back in menu, see Face expanded with children (Primer, Foundation, etc.)
6. Click "Primer" → View primer products only
```

### Pattern 2: Filter by Clicking Sidebar
```
1. On /shop/makeup/face page
2. See sidebar with Face highlighted
3. See nested items: Primer, Foundation, Concealer
4. Click "Foundation" → Update to /shop/makeup/face/foundation
5. Sidebar updates - Foundation now highlighted
6. Products update - Only foundation products shown
7. Click "✓ View All Makeup" → Back to all makeup
```

### Pattern 3: Navigate Using Breadcrumbs
```
Page: /shop/makeup/face/primer

Breadcrumb: Shop > Makeup > Face > Primer

Click "Makeup" → /shop/makeup (all makeup products)
Click "Face" → /shop/makeup/face (face + all nested)
```

---

## Loading States

### Initial Page Load
```
[Loading spinner in product grid area]

Sidebar: Shows category list (fast - already fetched in route)
Products: Shows "Loading..." or skeleton cards

After 100-300ms: Full page renders with products
```

### Category Click
```
User clicks "Foundation" in sidebar

URL updates immediately: /shop/makeup/face/foundation
Sidebar updates: Foundation now highlighted

Products: Brief skeleton loading, then updates with 
          new products (usually fast - < 200ms)
```

---

## Responsive Breakpoints

### Desktop (1024px+)
- Sidebar: 25% width (sticky)
- Products: 75% width
- Product grid: 4 columns
- Sidebar behavior: Always visible

### Tablet (768px - 1023px)
- Sidebar: Full width (above products)
- Products: Full width (below sidebar)
- Product grid: 2 columns
- Sidebar behavior: Scrollable, sticky container

### Mobile (< 768px)
- Sidebar: Full width
- Products: Full width
- Product grid: 1-2 columns
- Sidebar behavior: Full width scrollable

---

## Empty States

### No Categories Under Main Category
```
Shows only:
  ✓ View All Makeup

If no main categories exist, no sidebar shown
(just full-width product grid)
```

### No Products in Category
```
Sidebar appears normally
Product area shows: "No products found in this category"
With link to "View All Products" or parent category
```

---

Generated: 2026-06-07  
Visual Reference: Complete UI Mockups & Interactions
