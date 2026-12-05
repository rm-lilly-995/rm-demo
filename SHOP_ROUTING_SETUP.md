# Complete Shop Routing System - Implementation Guide

## 📋 Overview

This document describes the fully functional nested category routing system implemented for your e-commerce platform. The system supports multi-level category hierarchies (Category → SubCategory → Child SubCategory) with slug-based URLs for optimal SEO.

---

## 🏗️ Architecture

### Route Structure

```
/shop/[category]                                      → Level 1: Category view
/shop/[category]/[subCategory]                        → Level 2: SubCategory view
/shop/[category]/[subCategory]/[childCategory]        → Level 3: Nested SubCategory view
```

### Menu Flow Example

```
Menu Structure:
├── Skin (Category)
│   ├── Cleansers (SubCategory, parentId: null)
│   │   ├── Face Wash (SubCategory, parentId: Cleansers.id)
│   │   │   ├── Gel Cleanser (SubCategory, parentId: Face Wash.id)
│   │   │   └── Foam Cleanser
│   │   └── Body Wash
│   └── Moisturizers
└── Hair (Category)
    └── Shampoos

User Clicks in Menu:
  Skin → /shop/skin
  Skin > Cleansers → /shop/skin/cleansers
  Skin > Cleansers > Face Wash → /shop/skin/cleansers/face-wash
  "View All" next to category → /shop/skin (back to top category)
```

---

## 🔧 Implementation Details

### 1. Route Pages (Server Components)

#### `app/shop/[category]/page.tsx`
**Purpose:** Display all products in a top-level category

```typescript
// Key features:
- Receives params: Promise<{ category: string }>
- Decodes URL segment: decodeURIComponent(categorySlug)
- Finds category: findCategoryByRouteSegment(decodedSlug)
- Fetches ALL products in this category (no subcategory filtering)
- Displays products using ProductGrid component
```

**URL Examples:**
- `/shop/Skin` → shows all skin products
- `/shop/skin` → case-insensitive, same result
- `/shop/Hair` → shows all hair products

#### `app/shop/[category]/[subCategory]/page.tsx`
**Purpose:** Display all products in a subcategory and its descendants

```typescript
// Key features:
- Receives params: Promise<{ category: string; subCategory: string }>
- Finds parent subcategory with parentId: null
- Gets all descendant subcategories: getAllDescendantIds(subCategory.id)
- Fetches products across entire subcategory tree
- Breadcrumb navigation: Shop > {category} > {subCategory}
```

**URL Examples:**
- `/shop/Skin/Cleansers` → shows all products in Cleansers + child subcategories
- `/shop/Skin/Moisturizers`

#### `app/shop/[category]/[subCategory]/[childCategory]/page.tsx`
**Purpose:** Display products in a nested subcategory

```typescript
// Key features:
- Receives 3 params: category, subCategory, childCategory
- Finds parent subcategory (under category with parentId: null)
- Finds child subcategory (under parent with parentId: parent.id)
- Gets all descendants of child subcategory
- Breadcrumb: Shop > {category} > {subCategory} > {childCategory}
```

**URL Examples:**
- `/shop/Skin/Cleansers/Face-Wash` → shows all Face Wash products
- `/shop/Skin/Cleansers/Face-Wash/Gel-Cleanser`

---

### 2. Database Lookup System

**File:** `lib/shop-route-server.ts`

The system uses flexible matching to handle both slugified and raw category names:

```typescript
findCategoryByRouteSegment(segment: "skin") // finds category with:
  ✓ slug: "skin"
  ✓ slug: "Skin"
  ✓ name: "Skin" (case-insensitive)
  ✓ name: "SKIN"
```

**Why this works:**
- URL slugification converts "Face Wash" → "face-wash"
- Database may store slug as "face-wash" or name as "Face Wash"
- Lookup tries ALL possible candidates with OR conditions
- Guarantees match regardless of casing or slug format

---

### 3. Product Fetching Logic

```typescript
// Step 1: Find the target category/subcategory
const category = await findCategoryByRouteSegment(categorySlug);

// Step 2: Get all descendant IDs (important!)
const descendantIds = await getAllDescendantIds(category.id);
// Returns: [subCat1.id, subCat2.id, nestedSubCat.id, ...]

// Step 3: Fetch products with any of these subcategory IDs
const products = await prisma.product.findMany({
  where: {
    categoryId: category.id,
    subCategoryId: { in: descendantIds },  // ← KEY LINE
    deletedAt: null,
  },
  include: { brand: true, subCategory: true },
  orderBy: { createdAt: "desc" },
});

// Step 4: Pass to UI component
<ProductGrid products={products} />
```

**Why `getAllDescendantIds()` is needed:**
- Without it: `/shop/Skin/Cleansers` would only show direct Cleansers products, missing Face Wash sub-products
- With it: Shows all products in entire Cleansers tree (Cleansers + Face Wash + Gel Cleanser + Foam Cleanser)

---

### 4. Menu Link Generation

**Files:** 
- `components/CategoryTreeV2.tsx` - Main category tree
- `components/NavbarClient.tsx` - Mobile menu
- `components/NewMain.tsx` - Desktop navigation

**Pattern (all components):**
```typescript
const buildPath = (chain: string[]) => {
  const segmentPath = chain
    .filter(Boolean)
    .map((segment) => encodeURIComponent(slugify(segment)))  // ← Slugify + encode
    .join("/");
  return `/shop/${segmentPath}`;
};

// Usage:
buildPath(["Skin"])                              // → /shop/skin
buildPath(["Skin", "Cleansers"])                 // → /shop/skin/cleansers
buildPath(["Skin", "Cleansers", "Face Wash"])    // → /shop/skin/cleansers/face-wash
```

**Key Points:**
- `slugify()` converts: "Face Wash" → "face-wash"
- `encodeURIComponent()` encodes special chars: "face-wash" → "face-wash"
- Menu clicks generate URLs that route lookups can find

---

### 5. URL Normalization Utilities

**File:** `lib/shop-route-normalize.ts`

```typescript
slugify("Face Wash")                    // → "face-wash"
slugify("Face-Wash")                    // → "face-wash"
slugify("Face  WASH  ")                 // → "face-wash"

decodeURIComponent("face%20wash")       // → "face wash"
// Then slugify again: → "face-wash"

routeSegmentCandidates("face-wash") // Returns object with:
  {
    normalized: "face-wash",            // After slugify
    raw: "face-wash",                   // Original
    withSpaces: "face wash",            // Spaces from hyphens
  }
```

---

## 🧪 Testing Guide

### Test 1: Category Navigation
1. Open homepage
2. Open mobile menu (hamburger icon)
3. Click on "Skin" category
4. ✅ Should navigate to `/shop/skin`
5. ✅ Should display all Skin products from ProductGrid

### Test 2: SubCategory Navigation
1. Open menu again
2. Click "Cleansers" under "Skin"
3. ✅ Should navigate to `/shop/skin/cleansers`
4. ✅ Should show breadcrumb: "Shop / Skin / Cleansers"
5. ✅ Should display Cleansers + all nested subcategory products

### Test 3: Nested SubCategory Navigation
1. (If your data has 3 levels) Click "Face Wash" under "Cleansers"
2. ✅ Should navigate to `/shop/skin/cleansers/face-wash`
3. ✅ Breadcrumb: "Shop / Skin / Cleansers / Face Wash"
4. ✅ Products displayed for Face Wash category

### Test 4: Direct URL Entry
1. Paste `/shop/skin` in browser
2. ✅ Should load and show products
3. Paste `/shop/skin/cleansers`
4. ✅ Should load subcategory
5. Paste `/shop/skin/cleansers/face-wash`
6. ✅ Should load nested category

### Test 5: Case Insensitivity
1. Try `/shop/SKIN`
2. ✅ Should work (case-insensitive)
3. Try `/shop/Skin/CLEANSERS`
4. ✅ Should work

### Test 6: View All Functionality
1. In category/subcategory view
2. Click breadcrumb link to parent category
3. ✅ Should navigate up one level
4. ✅ Should show fewer/different products

### Test 7: Product Count Verification
```
Expected:
/shop/skin:                     100 items (all skin products)
/shop/skin/cleansers:           30 items (cleansers + sub-products)
/shop/skin/cleansers/face-wash: 15 items (face wash + sub-products)
```

---

## 📊 Database Schema

```sql
Category (Top Level)
├─ id: UUID
├─ name: "Skin"
├─ slug: "skin"
└─ subCategories: SubCategory[]

SubCategory (Nested Tree)
├─ id: UUID
├─ name: "Cleansers"
├─ slug: "cleansers"
├─ categoryId: Category.id (what category belongs to)
├─ parentId: SubCategory.id (parent in tree, NULL for top-level)
└─ children: SubCategory[] (sub-items in tree)

Product
├─ id: UUID
├─ name: "Gel Cleanser"
├─ categoryId: Category.id
├─ subCategoryId: SubCategory.id (can be any level)
└─ ...other fields...
```

**Important:** Products can have `subCategoryId` pointing to ANY level of SubCategory (top-level or nested). The `getAllDescendantIds()` function handles fetching all products regardless of their specific subcategory depth.

---

## 🔍 URL Examples

| User Action | Generated URL | Route Matches | Shows Products From |
|---|---|---|---|
| Click "Skin" | `/shop/skin` | `[category]` | All Skin category products |
| Click "Cleansers" | `/shop/skin/cleansers` | `[category]/[subCategory]` | Cleansers + all nested subcategories |
| Click "Face Wash" | `/shop/skin/cleansers/face-wash` | `[category]/[subCategory]/[childCategory]` | Face Wash + all nested subcategories |
| Direct: `/shop/hair` | `/shop/hair` | `[category]` | All Hair products |
| Direct: `/shop/skin/moisturizers` | `/shop/skin/moisturizers` | `[category]/[subCategory]` | Moisturizers + nested |

---

## 🚀 Deployment Checklist

- [ ] All categories have `slug` field populated
- [ ] All subcategories have `slug` field populated
- [ ] `slug` values are unique (enforce at DB level)
- [ ] Test category navigation in mobile menu
- [ ] Test category navigation in desktop menu
- [ ] Verify products display correctly
- [ ] Test breadcrumb navigation
- [ ] Check SEO URLs in browser address bar
- [ ] Test direct URL entry
- [ ] Verify 404 handling for non-existent categories

---

## 🐛 Troubleshooting

### Problem: 404 on `/shop/Skin`
**Solution:** Check if category slug exists in database and matches `findCategoryByRouteSegment()` lookup

### Problem: Products not showing
**Solution:** Verify:
1. Products have correct `categoryId`
2. Products have `subCategoryId` in descendant tree
3. `getAllDescendantIds()` returns correct IDs
4. Products don't have `deletedAt` set

### Problem: Breadcrumb link is broken
**Solution:** Verify the `href` in breadcrumb uses correct slugified segments from `buildPath()`

### Problem: Case-sensitive matching failures
**Solution:** Ensure all `OR` conditions in route lookup use:
- `{ equals: value, mode: "insensitive" }` for name field
- Both slug and name fields with multiple variants

---

## 📝 Key Code Files

1. **Route Pages:** 
   - `app/shop/[category]/page.tsx`
   - `app/shop/[category]/[subCategory]/page.tsx`
   - `app/shop/[category]/[subCategory]/[childCategory]/page.tsx`

2. **Server Utilities:**
   - `lib/shop-route-server.ts` (database lookups)
   - `lib/shop-route-normalize.ts` (URL normalization)

3. **UI Components:**
   - `components/CategoryTreeV2.tsx` (menu tree)
   - `components/NavbarClient.tsx` (mobile menu)
   - `components/NewMain.tsx` (nav integration)
   - `app/category/[id]/ProductGrid.tsx` (product display)

4. **Core Functions:**
   - `slugify()` - in `types/offers.ts`
   - `getAllDescendantIds()` - in `lib/offers.ts`

---

## 💡 Pro Tips

1. **Performance:** Descendants are cached, so deep trees remain fast
2. **SEO:** URLs use category names (slugified), not IDs
3. **Flexibility:** Three-level nesting is max, but can be extended
4. **Extensibility:** Add more route levels by creating `[deeperCategory]/page.tsx`

---

Generated: 2026-06-07
Last Updated: Complete Implementation
