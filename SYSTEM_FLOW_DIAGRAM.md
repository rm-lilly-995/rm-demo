# System Flow Diagram

## Complete Functional Flow

```mermaid
graph TD
    A["User Clicks Menu Item"] -->|"Skin"| B["buildPath(['Skin'])<br/>/shop/skin"]
    A -->|"Cleansers"| C["buildPath(['Skin', 'Cleansers'])<br/>/shop/skin/cleansers"]
    A -->|"Face Wash"| D["buildPath(['Skin', 'Cleansers', 'Face Wash'])<br/>/shop/skin/cleansers/face-wash"]
    
    B -->|URL Navigate| E["Route: [category]<br/>page.tsx"]
    C -->|URL Navigate| F["Route: [category]/[subCategory]<br/>page.tsx"]
    D -->|URL Navigate| G["Route: [category]/[subCategory]/[childCategory]<br/>page.tsx"]
    
    E -->|decodeURIComponent| E1["'skin'"]
    F -->|decodeURIComponent| F1["'skin', 'cleansers'"]
    G -->|decodeURIComponent| G1["'skin', 'cleansers', 'face-wash'"]
    
    E1 -->|Lookup| H["findCategoryByRouteSegment<br/>('skin')"]
    F1 -->|Lookup| I["findCategoryByRouteSegment<br/>('skin')<br/>+<br/>findSubCategoryByRouteSegment<br/>('skin', 'cleansers', null)"]
    G1 -->|Lookup| J["findCategoryByRouteSegment<br/>findSubCategoryByRouteSegment<br/>findChildCategoryByRouteSegment"]
    
    H -->|SQL OR Match| H1["Search<br/>slug='skin' OR<br/>name='skin'<br/>case-insensitive"]
    I -->|SQL OR Match| I1["Find Category<br/>+<br/>Find SubCategory<br/>with parentId=null"]
    J -->|SQL OR Match| J1["Find Category<br/>Find Parent SubCategory<br/>Find Child SubCategory<br/>with correct parentId"]
    
    H1 -->|Result| H2["Category Object"]
    I1 -->|Result| I2["Category + SubCategory"]
    J1 -->|Result| J2["Category + Parent + Child"]
    
    H2 -->|Query Products| H3["prisma.product.findMany<br/>where: categoryId=cat.id"]
    I2 -->|Get Descendants| I3["getAllDescendantIds<br/>subCategory.id<br/>Returns all children IDs"]
    J2 -->|Get Descendants| J3["getAllDescendantIds<br/>childCategory.id<br/>Returns all children IDs"]
    
    I3 -->|Query Products| I4["prisma.product.findMany<br/>subCategoryId: in descendantIds"]
    J3 -->|Query Products| J4["prisma.product.findMany<br/>subCategoryId: in descendantIds"]
    
    H3 -->|Results| H4["Array of Products"]
    I4 -->|Results| I5["Array of Products<br/>including nested"]
    J4 -->|Results| J5["Array of Products<br/>deep nested"]
    
    H4 -->|Pass to UI| H5["ProductGrid<br/>products=products"]
    I5 -->|Pass to UI| I6["ProductGrid<br/>products=products"]
    J5 -->|Pass to UI| J6["ProductGrid<br/>products=products"]
    
    H5 -->|Render| H6["Display All Products<br/>for Category"]
    I6 -->|Render| I7["Display All Products<br/>for Category Tree"]
    J6 -->|Render| J7["Display All Products<br/>for Deep Tree"]
```

## Database Lookup Strategy

```mermaid
graph LR
    A["URL Segment<br/>face-wash"] --> B["Decode<br/>Face Wash"]
    B --> C["Build Match<br/>Conditions"]
    C --> D["SQL OR<br/>slug='face-wash'<br/>slug='Face Wash'<br/>name='face wash'<br/>name='Face wash'"]
    D --> E{Found?}
    E -->|Yes| F["Return Category<br/>Object"]
    E -->|No| G["404 Not Found"]
    F --> H["Use to fetch<br/>products"]
```

## Product Hierarchy Fetch

```mermaid
graph TD
    A["Target SubCategory<br/>Cleansers"] --> B["getAllDescendantIds<br/>Cleansers.id"]
    B --> C["Returns Array:<br/>Cleansers.id,<br/>Face Wash.id,<br/>Gel Cleanser.id,<br/>Foam Cleanser.id"]
    C --> D["Query Products<br/>WHERE subCategoryId<br/>IN descendantIds"]
    D --> E["Get ALL Products:<br/>- Cleansers Products<br/>- Face Wash Products<br/>- Gel Cleanser Products<br/>- Foam Cleanser Products"]
    E --> F["Display in ProductGrid<br/>Single Unified View"]
```

## Menu Component Link Generation

```mermaid
graph LR
    A["Category Tree Data<br/>Skin: {<br/>  name: 'Skin',<br/>  subCategories: [<br/>    Cleansers: {<br/>      subCategories: [<br/>        Face Wash<br/>      ]<br/>    }<br/>  ]<br/>}"] 
    
    --> B["buildPath<br/>function"]
    
    B --> C["Skin Link<br/>buildPath(['Skin'])"]
    B --> D["Cleansers Link<br/>buildPath(['Skin', 'Cleansers'])"]
    B --> E["Face Wash Link<br/>buildPath(['Skin', 'Cleansers',<br/>'Face Wash'])"]
    
    C --> C1["/shop/skin"]
    D --> D1["/shop/skin/cleansers"]
    E --> E1["/shop/skin/cleansers/face-wash"]
    
    C1 --> F["Category Page"]
    D1 --> G["SubCategory Page"]
    E1 --> H["Nested SubCategory Page"]
```

## Complete Request Cycle

```
User Action
    ↓
Menu Click (e.g., "Cleansers")
    ↓
buildPath(['Skin', 'Cleansers'])
    ↓
slugify + encodeURIComponent
    ↓
Navigate to /shop/skin/cleansers
    ↓
Route: [category]/[subCategory]/page.tsx
    ↓
params: Promise<{category: 'skin', subCategory: 'cleansers'}>
    ↓
await params (Next.js 15+)
    ↓
decodeURIComponent
    ↓
findCategoryByRouteSegment('skin')
findSubCategoryByRouteSegment(catId, 'cleansers', null)
    ↓
Database lookup with OR conditions
    ↓
Get category & subcategory objects
    ↓
getAllDescendantIds(subCategory.id)
    ↓
prisma.product.findMany({subCategoryId: in [...]})
    ↓
<ProductGrid products={products} />
    ↓
Display 30 products on page
```

## Key Design Decisions

1. **Slugification at All Levels**
   - Menu builds links with slugified segments
   - URL contains slugified names (SEO friendly)
   - Database lookup handles matching

2. **Case Insensitive Matching**
   - `/shop/Skin` == `/shop/skin` == `/shop/SKIN`
   - DB lookup uses `mode: 'insensitive'`

3. **Tree Descendants Fetching**
   - `getAllDescendantIds()` crucial for showing nested products
   - Without it: only direct products shown
   - With it: complete category tree products shown

4. **Three-Level Nesting**
   - Level 1: Category (top-level only)
   - Level 2: SubCategory with parentId=null
   - Level 3: SubCategory with parentId=parent.id
   - Extensible to more levels

5. **SEO-Friendly URLs**
   - Names used in URL, not IDs
   - Human readable: `/shop/skin/cleansers/face-wash`
   - vs non-SEO: `/shop/category/sub/deep?ids=123`
