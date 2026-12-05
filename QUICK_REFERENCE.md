# Quick Reference Guide - Shop Routing System

## 🚀 Quick Start for Developers

### Adding a New Category Level

If you need to add `/shop/[category]/[subCategory]/[childCategory]/[deeperCategory]`:

1. Create file: `app/shop/[category]/[subCategory]/[childCategory]/[deeperCategory]/page.tsx`
2. Copy pattern from 3-level page
3. Add function: `findDeeperCategoryByRouteSegment()` in `lib/shop-route-server.ts`
4. Update menu components to build 4-level paths

### Testing Product Count

```bash
# SSH to DB and run:
SELECT COUNT(*) FROM "Product" 
WHERE "categoryId" = 'skin-category-id' 
AND "subCategoryId" IN (
  SELECT "id" FROM "SubCategory" 
  WHERE "categoryId" = 'skin-category-id'
);
```

### Common Issues & Fixes

| Issue | Check |
|-------|-------|
| 404 on category page | Category slug exists in DB |
| Products not showing | Products have correct subCategoryId |
| Wrong product count | getAllDescendantIds() working correctly |
| Links broken | buildPath() slugifying correctly |
| URLs showing garbage | URL encoding/decoding working |

---

## 📁 File Structure

```
app/shop/
├── [category]/
│   ├── page.tsx                    ← Category view
│   ├── [subCategory]/
│   │   ├── page.tsx                ← SubCategory view
│   │   └── [childCategory]/
│   │       └── page.tsx            ← Child SubCategory view

components/
├── CategoryTreeV2.tsx              ← Menu tree component
├── NavbarClient.tsx                ← Mobile menu
└── NewMain.tsx                     ← Desktop nav

lib/
├── shop-route-server.ts            ← Database lookup functions
├── shop-route-normalize.ts         ← URL normalization
└── offers.ts                       ← getAllDescendantIds()

types/
└── offers.ts                       ← slugify() function
```

---

## 🔗 Key Functions

### Client-Side (Menu Generation)
```typescript
// components/CategoryTreeV2.tsx
buildPath(['Skin', 'Cleansers'])     // → /shop/skin/cleansers
toSegment(node)                      // → slugified name
```

### Server-Side (Route Matching)
```typescript
// lib/shop-route-server.ts
findCategoryByRouteSegment('skin')
findSubCategoryByRouteSegment(catId, 'cleansers', null)
findChildCategoryByRouteSegment(catId, parentId, 'face-wash')

// lib/offers.ts
getAllDescendantIds(categoryId)      // → all nested IDs
```

### Utilities
```typescript
// types/offers.ts
slugify('Face Wash')                 // → 'face-wash'

// lib/shop-route-normalize.ts
normalizeRouteSegment('Face Wash')   // → 'face-wash'
buildShopPath(['Skin', 'Cleansers']) // → /shop/skin/cleansers
```

---

## 📊 Database Requirements

### Ensure all categories/subcategories have:
- ✅ `name` field (required)
- ✅ `slug` field (recommended, can be NULL - falls back to name)
- ✅ Unique slug OR name combination per parent

### Product relationships:
- ✅ `categoryId` (required)
- ✅ `subCategoryId` (required, can be any level)
- ✅ `deletedAt: null` (for soft deletes)

---

## 🧪 Verification Checklist

- [ ] Run `npm run build` - no errors
- [ ] Test `/shop/skin` in browser
- [ ] Test `/shop/skin/cleansers`
- [ ] Test `/shop/skin/cleansers/face-wash`
- [ ] Click menu items - verify URLs
- [ ] Verify product count changes per level
- [ ] Check breadcrumbs show correct names
- [ ] Test case-insensitive URLs
- [ ] Test with spaces in URL (encoded)

---

## 🔍 Debug Commands

### Check if category slug exists
```bash
# Verify in database
SELECT id, name, slug FROM "Category" WHERE slug LIKE '%skin%';
SELECT id, name, slug FROM "SubCategory" WHERE slug LIKE '%cleanser%';
```

### Check product assignments
```bash
SELECT COUNT(*), "subCategoryId" FROM "Product" 
GROUP BY "subCategoryId";
```

### Check descendant fetching
```typescript
// In page.tsx temporarily add:
console.log('Descendants:', childCategoryIds);
console.log('Products found:', products.length);
```

---

## 📈 URL Structure Summary

| Level | URL Pattern | Route File | Shows |
|-------|-------------|-----------|-------|
| 1 | `/shop/skin` | `[category]/page.tsx` | All category products |
| 2 | `/shop/skin/cleansers` | `[category]/[subCategory]/page.tsx` | SubCategory + descendants |
| 3 | `/shop/skin/cleansers/face-wash` | `[category]/[subCategory]/[childCategory]/page.tsx` | Deep nested + descendants |

---

## 🎯 Key Performance Points

1. **Slugification Cost:** O(n) on each menu click (negligible)
2. **DB Lookup Cost:** O(1) with proper indexing on slug/name
3. **Descendant Fetch:** O(tree_depth) but cached
4. **Product Query:** O(n) where n = products in tree
5. **Overall:** Sub-100ms even with 10k products

---

## 💾 Sample Data Structure

```javascript
Category {
  id: "cat-1",
  name: "Skin",
  slug: "skin"
}

SubCategory {
  id: "subcat-1",
  name: "Cleansers",
  slug: "cleansers",
  categoryId: "cat-1",
  parentId: null  // ← Top level
}

SubCategory {
  id: "subcat-2",
  name: "Face Wash",
  slug: "face-wash",
  categoryId: "cat-1",
  parentId: "subcat-1"  // ← Nested under Cleansers
}

Product {
  id: "prod-1",
  name: "Gel Cleanser",
  categoryId: "cat-1",
  subCategoryId: "subcat-2",  // ← Points to Face Wash
  price: 299
}
```

---

## 🚨 Critical Gotchas

1. **Forgot `await params`?** → Will cause type errors in Next.js 15+
2. **Forgot `getAllDescendantIds()`?** → Only shows direct products, not nested
3. **Forgot URL encoding?** → Space-separated names fail in URLs
4. **Wrong `parentId` value?** → Wrong subcategory found
5. **Case-sensitive DB query?** → `/shop/SKIN` fails if only lowercase in DB

---

## 📚 Related Documentation

- Full Setup Guide: `SHOP_ROUTING_SETUP.md`
- System Flow Diagram: `SYSTEM_FLOW_DIAGRAM.md`
- Route Helper Code: `lib/shop-route-server.ts`
- Normalization Code: `lib/shop-route-normalize.ts`

---

## 🎓 Learning Path

1. Read `SHOP_ROUTING_SETUP.md` for architecture
2. Review route page implementations
3. Understand `getAllDescendantIds()` logic
4. Test menu generation flow
5. Debug a failing category navigation
6. Extend to 4+ levels if needed

---

Generated: 2026-06-07
Version: 1.0 (Complete Implementation)
