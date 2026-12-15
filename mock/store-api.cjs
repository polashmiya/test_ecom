// DEVELOPMENT ONLY. A local stand-in for the Store API (backend guide, section 3),
// shaped exactly like the guide's sample responses, so the UI can be used while the
// real endpoints are not deployed. The app never imports this file.
// Run with: npm run dev:mock
const http = require('http');
const PORT = Number(process.env.PORT || 4010);

const branches1 = [
  { BranchID: 1, BranchName: 'Gulshan', BranchCode: 'GUL', BranchAddress: 'Gulshan-1, Dhaka', MobileNumber: '01711111111', Email: null, IsDefault: true },
  { BranchID: 2, BranchName: 'Mohammadpur', BranchCode: 'MOH', BranchAddress: 'Town Hall, Mohammadpur', MobileNumber: '01722222222', Email: null },
  { BranchID: 3, BranchName: 'Pallabi', BranchCode: 'PAL', BranchAddress: 'Mirpur 12, Pallabi', MobileNumber: null, Email: null },
];
const shop = { ConcernTypeID: 1, ConcernTypeName: 'E-commerce', LogoUrl: null, InfoText: null, ExternalLink: null, ReturnPolicy: null };
const site = {
  AccountID: 1, AccountName: 'Prince Group of Companies', Domain: 'shop.princebazar.com', BrandingModeID: 1, BrandingModeName: 'Name and logo',
  BusinessUnits: [
    { ...shop, LogoUrl: '/api/store/v1/media/logo1', ReturnPolicy: 'Return within 3 days with the invoice.', BusinessUnitID: 1, BusinessUnitName: 'Prince Bazar Limited', SecondaryName: null, BusinessUnitCode: 'PB', BusinessUnitAddress: 'Dhaka', Website: 'https://princebazar.com', MobileNumber: '01700000000', Email: 'info@princebazar.com', Branches: branches1 },
    { ...shop, BusinessUnitID: 6, BusinessUnitName: 'Metro Bazar Limited', SecondaryName: 'Groceries & household', BusinessUnitCode: 'MB', BusinessUnitAddress: 'Uttara, Dhaka', Website: null, MobileNumber: '01800000000', Email: null, Branches: [branches1[0]] },
    { ...shop, BusinessUnitID: 7, BusinessUnitName: 'Prince Sweets & Bakery', SecondaryName: null, BusinessUnitCode: 'PS', BusinessUnitAddress: null, Website: null, MobileNumber: null, Email: null, Branches: [] },
    { ...shop, ConcernTypeID: 2, ConcernTypeName: 'Information only', InfoText: 'Rooms and banquet hall booking.\nOpen every day.', ExternalLink: 'https://example.com/book', BusinessUnitID: 8, BusinessUnitName: 'Grand Prince Hotel', SecondaryName: null, BusinessUnitCode: 'GPH', BusinessUnitAddress: 'Dhaka', Website: null, MobileNumber: '01900000000', Email: null, Branches: [] },
  ],
};

const cats = [
  { CategoryID: 30, CategoryName: 'Grocery', Serial: 4, IsShowOnHome: true, img: 'c30', subs: [[41, 'Rice & Grains'], [40, 'Oil & Ghee'], [43, 'Pulses']] },
  { CategoryID: 31, CategoryName: 'Dairy', Serial: 5, IsShowOnHome: true, img: null, subs: [[44, 'Milk'], [46, 'Eggs']] },
  { CategoryID: 32, CategoryName: 'Household', Serial: 6, IsShowOnHome: false, img: null, subs: [[45, 'Cleaning']] },
  { CategoryID: 40, CategoryName: 'Clothing', Serial: 7, IsShowOnHome: true, img: 'c40', subs: [[52, 'Polo']] },
];
const names = {
  41: ['Miniket Rice 5kg', 'Nazirshail Rice 1kg', 'Miniket Rice 25kg', 'Chinigura Rice 2kg', 'Basmati Rice 1kg'],
  40: ['Soybean Oil 2L', 'Mustard Oil 1L', 'Ghee 400g'], 43: ['Red Lentil 1kg', 'Chickpeas 1kg', 'Mung Dal 1kg'],
  44: ['Fresh Milk 1L', 'Full Cream Milk Powder 500g', 'Sweet Yogurt 500g', 'Butter 200g', 'Chocolate Milk 250ml'], 46: ['Eggs (dozen)'],
  45: ['Dish Soap', 'Floor Cleaner 1L', 'Detergent 1kg', 'Glass Cleaner', 'Toilet Cleaner'], 52: ['Cotton Polo Shirt', 'Striped Polo Shirt'],
};
let id = 200;
const items = [];
for (const c of cats) for (const [sid] of c.subs) for (const n of names[sid] || []) {
  const i = id++;
  items.push({ ItemID: i, ItemName: n, ImageUrl: i % 4 === 3 ? null : `/api/store/v1/media/p${i}`, Price: 40 + ((i * 37) % 900), UomName: sid === 41 ? 'Bag' : 'Pcs',
    IsInStock: i % 5 !== 1, CategoryID: c.CategoryID, SubCategoryID: sid, IsFeatured: i % 6 === 0, IsBestSelling: i % 7 === 0, tags: n.toLowerCase().split(/\W+/).filter((w) => w.length > 2).slice(0, 2) });
}
const sections = [
  { RowID: 1, Title: 'Best Selling Products', Serial: 1, ids: items.filter((x) => x.IsBestSelling || x.ItemID % 3 === 0).map((x) => x.ItemID) },
  { RowID: 2, Title: 'Featured Products', Serial: 2, ids: items.filter((x) => x.IsFeatured || x.ItemID % 4 === 0).map((x) => x.ItemID) },
];
const card = ({ tags, ...x }) => x;
const inStockFirst = (a, b) => (b.IsInStock - a.IsInStock) || a.ItemName.localeCompare(b.ItemName);
const live = (filterFn) => items.filter(filterFn).sort(inStockFirst);

function categoryList(branch) {
  return {
    TotalProductCount: items.length,
    Categories: cats.map((c) => {
      const ci = items.filter((x) => x.CategoryID === c.CategoryID);
      return { CategoryID: c.CategoryID, CategoryName: c.CategoryName, ImageUrl: c.img ? `/api/store/v1/media/${c.img}` : null, Serial: c.Serial, IsShowOnHome: c.IsShowOnHome,
        ProductCount: ci.length, InStockCount: branch ? ci.filter((x) => x.IsInStock).length : null,
        SubCategories: c.subs.map(([sid, sn], k) => { const si = ci.filter((x) => x.SubCategoryID === sid); return { SubCategoryID: sid, SubCategoryName: sn, ImageUrl: null, Serial: k + 1, ProductCount: si.length, InStockCount: branch ? si.filter((x) => x.IsInStock).length : null }; }),
      };
    }),
  };
}
const banners = {
  home: [
    { BannerID: 5, Serial: 1, Title: 'Miniket Rice 5kg', Message: 'Premium rice for the whole family at a special price.', LinkUrl: null, OfferText: null, Product: { ItemID: 200, BusinessUnitID: 1, ItemName: 'Miniket Rice 5kg', ImageUrl: '/api/store/v1/media/p200', Price: 420 } },
    { BannerID: 7, Serial: 2, Title: 'Grocery Week', Message: 'Savings on rice, oil and dairy.', LinkUrl: 'https://example.com/post/1', OfferText: 'Up to 10% OFF', Product: null },
  ],
  1: [
    { BannerID: 11, Serial: 1, Title: 'Eid Bundle Offer', Message: 'Buy a family grocery bundle and save 12%.', LinkUrl: 'https://example.com/post/2', OfferText: 'Combo deal', Product: null },
    { BannerID: 12, Serial: 2, Title: 'Soybean Oil 2L', Message: 'Stock up your kitchen at Prince Bazar.', LinkUrl: null, OfferText: null, Product: { ItemID: 205, BusinessUnitID: 1, ItemName: 'Soybean Oil 2L', ImageUrl: '/api/store/v1/media/p205', Price: 360 } },
  ],
};
const popups = {
  home: { BannerID: 9, Title: 'Welcome offer', Message: 'Get 10% off on your first order', LinkUrl: 'https://example.com/offer', FrequencyTypeID: 1, FrequencyTypeName: 'Once per visit', VersionNo: 3 },
  1: null,
};

// Guest carts (guide 3A), in memory: key -> business unit -> lines. Stock per item and branch decides OUT_OF_STOCK / STOCK_LIMIT.
const carts = new Map();
const stockOf = (item, branch) => (item.IsInStock ? (item.ItemID + Number(branch)) % 4 === 0 ? 0 : 5 : 0);
const sizesOf = (item) => (item.CategoryID === 40 ? ['S', 'M', 'L'] : []);
function cartView(key, bu, branch) {
  const lines = (carts.get(key)?.[bu] ?? []).map((l) => {
    const it = items.find((x) => x.ItemID === l.ItemID);
    const used = carts.get(key)[bu].filter((x) => x.ItemID === l.ItemID).reduce((a, x) => a + x.Quantity, 0);
    const stock = stockOf(it, branch);
    return { ItemID: l.ItemID, SizeID: l.SizeID, SizeName: l.SizeID ? sizesOf(it)[l.SizeID - 1] : null, ItemName: it.ItemName, ImageUrl: it.ImageUrl, UomName: it.UomName, Price: it.Price,
      Quantity: l.Quantity, LineTotal: it.Price * l.Quantity, AllowDecimalQuantity: it.SubCategoryID === 43, IsInStock: stock > 0, Issue: stock === 0 ? 'OUT_OF_STOCK' : used > stock ? 'STOCK_LIMIT' : null };
  });
  return { CartKey: carts.get(key)?.[bu] ? key : null, BusinessUnitID: Number(bu), BranchID: Number(branch), ItemCount: lines.length, Total: lines.reduce((a, l) => a + l.LineTotal, 0), CanCheckout: lines.length > 0 && lines.every((l) => !l.Issue), Lines: lines };
}
function cartWrite(res, method, key, b) {
  const refuse = (code, message) => fail(res, 200, code, message);
  const it = items.find((x) => x.ItemID === b.ItemID);
  let lines = carts.get(key)?.[b.BusinessUnitID] ?? [];
  const line = lines.find((l) => l.ItemID === b.ItemID && l.SizeID === (b.SizeID ?? null));
  const quantity = method === 'POST' ? (line?.Quantity ?? 0) + b.Quantity : b.Quantity;
  if (quantity > 0) {
    if (!it) return refuse('PRODUCT_NOT_AVAILABLE', 'This product is not available.');
    if (sizesOf(it).length && !b.SizeID) return refuse('SIZE_REQUIRED', 'Select a size.');
    if (!line || quantity > line.Quantity) {
      const stock = stockOf(it, b.BranchID);
      if (stock === 0) return refuse('OUT_OF_STOCK', 'This product is out of stock.');
      if (lines.filter((l) => l.ItemID === b.ItemID && l !== line).reduce((a, l) => a + l.Quantity, 0) + quantity > stock) return refuse('STOCK_LIMIT', 'The requested quantity is not available.');
    }
    if (!carts.has(key)) { key = require('crypto').randomBytes(16).toString('hex'); carts.set(key, {}); }
    if (line) line.Quantity = quantity; else lines = [...lines, { ItemID: b.ItemID, SizeID: b.SizeID ?? null, Quantity: quantity }];
  } else lines = lines.filter((l) => l !== line);
  if (carts.has(key)) carts.get(key)[b.BusinessUnitID] = lines;
  return ok(res, cartView(key, b.BusinessUnitID, b.BranchID));
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE', 'Access-Control-Allow-Headers': 'Content-Type, X-Cart-Key', 'Access-Control-Expose-Headers': 'X-Cart-Key, Retry-After', ...headers });
  res.end(JSON.stringify(body));
}
const ok = (res, data) => send(res, 200, { success: true, message: 'OK', errorCode: null, data });
const fail = (res, status, code, message) => send(res, status, { success: false, message, errorCode: code, data: null });
const colors = ['#e8d5b7', '#cfe3d4', '#d5dcef', '#f2d0c6', '#e6d3ee', '#f5e6b8'];

http.createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const q = Object.fromEntries(url.searchParams);
  const p = url.pathname.replace('/api/store/v1', '');
  if (req.method === 'OPTIONS') return send(res, 204, {});
  setTimeout(() => {
    if (p.startsWith('/media/')) {
      const key = p.slice(7); const n = [...key].reduce((a, c) => a + c.charCodeAt(0), 0);
      res.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, max-age=604800' });
      return res.end(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="${colors[n % colors.length]}"/><circle cx="200" cy="190" r="${80 + (n % 40)}" fill="#fff" opacity=".55"/><text x="200" y="370" font-size="22" text-anchor="middle" fill="#555" font-family="sans-serif">${key}</text></svg>`);
    }
    if (p === '/site/by-domain') {
      if (!q.domain) return fail(res, 200, 'VALIDATION', 'Domain is required.');
      if (q.domain !== 'shop.princebazar.com') return fail(res, 404, 'SITE_NOT_FOUND', 'No site found for this domain.');
      return ok(res, { ...site, Home: { Banners: banners.home, Popup: popups.home } });
    }
    const key = req.headers['x-cart-key'];
    if (p === '/cart/summary') return ok(res, Object.entries(carts.get(key) ?? {}).filter(([, l]) => l.length).map(([id, l]) => ({ BusinessUnitID: Number(id), ItemCount: l.length })));
    if (p === '/cart/items') {
      const chunks = [];
      req.on('data', (c) => chunks.push(c));
      return req.on('end', () => cartWrite(res, req.method, key, JSON.parse(Buffer.concat(chunks).toString())));
    }
    if (p === '/cart' && req.method === 'DELETE') {
      if (carts.has(key)) carts.get(key)[q.businessUnitId] = [];
      return ok(res, cartView(key, q.businessUnitId, 1));
    }
    if (p === '/cart') return ok(res, cartView(key, q.businessUnitId, q.branchId));
    const bu = site.BusinessUnits.find((b) => String(b.BusinessUnitID) === q.businessUnitId);
    if (p === '/site/popup') return ok(res, bu ? (popups[bu.BusinessUnitID] ?? null) : popups.home);
    if (!bu) return fail(res, 404, 'BUSINESS_UNIT_NOT_FOUND', 'Business unit not found.');
    if (bu.ConcernTypeID === 2) return fail(res, 200, 'CONCERN_INFO_ONLY', 'This concern does not sell online.');
    if (!q.branchId) return fail(res, 200, 'VALIDATION', 'BranchId is required.');
    if (!bu.Branches.some((b) => String(b.BranchID) === q.branchId)) return fail(res, 404, 'BRANCH_NOT_FOUND', 'Branch not found.');
    if (p === '/catalog/storefront' && bu.BusinessUnitID === 6) return ok(res, { Banners: [], Popup: null, Categories: { TotalProductCount: 0, Categories: [] }, Rows: [] });
    if (p === '/catalog/storefront') {
      const perRow = Number(q.perRow || 5);
      const rows = [
        ...sections.map((s) => { const l = live((x) => s.ids.includes(x.ItemID)); return { RowType: 'section', RowID: s.RowID, Title: s.Title, Serial: s.Serial, ProductCount: l.length, Products: l.slice(0, perRow).map(card) }; }),
        ...cats.filter((c) => c.IsShowOnHome).map((c) => { const l = live((x) => x.CategoryID === c.CategoryID); return { RowType: 'category', RowID: c.CategoryID, Title: c.CategoryName, Serial: c.Serial, ProductCount: l.length, Products: l.slice(0, perRow).map(card) }; }),
      ].filter((r) => r.Products.length);
      return ok(res, { Banners: banners[bu.BusinessUnitID] ?? [], Popup: null, Categories: categoryList(q.branchId), Rows: rows });
    }
    if (p === '/catalog/categories') return ok(res, categoryList(q.branchId));
    if (p === '/catalog/products') {
      const cat = q.categoryId && cats.find((c) => String(c.CategoryID) === q.categoryId);
      if (q.categoryId && !cat) return fail(res, 404, 'CATEGORY_NOT_FOUND', 'Category not found.');
      if (q.subCategoryId && !(cat ? cat.subs : cats.flatMap((c) => c.subs)).some(([s]) => String(s) === q.subCategoryId)) return fail(res, 404, 'SUB_CATEGORY_NOT_FOUND', 'Sub-category not found.');
      const sec = q.homeSectionId && sections.find((s) => String(s.RowID) === q.homeSectionId);
      if (q.homeSectionId && !sec) return fail(res, 404, 'HOME_SECTION_NOT_FOUND', 'Home section not found.');
      if (q.sort && !['default', 'name', 'price-asc', 'price-desc', 'newest'].includes(q.sort)) return fail(res, 200, 'VALIDATION', 'Sort is not valid.');
      let l = live((x) => (!cat || x.CategoryID === cat.CategoryID) && (!q.subCategoryId || String(x.SubCategoryID) === q.subCategoryId) && (!sec || sec.ids.includes(x.ItemID))
        && (!q.search || x.ItemName.toLowerCase().includes(q.search.toLowerCase()) || x.tags.includes(q.search.toLowerCase())) && (!q.tag || x.tags.includes(q.tag.toLowerCase())));
      if (q.sort === 'name') l.sort((a, b) => a.ItemName.localeCompare(b.ItemName));
      if (q.sort === 'price-asc') l.sort((a, b) => a.Price - b.Price);
      if (q.sort === 'price-desc') l.sort((a, b) => b.Price - a.Price);
      if (q.sort === 'newest') l.sort((a, b) => b.ItemID - a.ItemID);
      const page = Math.max(1, Number(q.page || 1)); const size = Math.min(60, Number(q.pageSize || 20));
      const cl = cat && categoryList(q.branchId).Categories.find((c) => c.CategoryID === cat.CategoryID);
      return ok(res, { CategoryName: cat ? cat.CategoryName : null, SubCategoryName: q.subCategoryId ? (cat || cats[0]).subs.find(([s]) => String(s) === q.subCategoryId)?.[1] ?? null : null,
        HomeSectionName: sec ? sec.Title : null, SubCategories: cl ? cl.SubCategories : null, Items: l.slice((page - 1) * size, page * size).map(card),
        TotalCount: l.length, Page: page, PageSize: size, TotalPages: Math.max(1, Math.ceil(l.length / size)) });
    }
    const m = p.match(/^\/catalog\/products\/(\d+)$/);
    if (m) {
      const it = items.find((x) => String(x.ItemID) === m[1]);
      if (!it) return fail(res, 404, 'PRODUCT_NOT_FOUND', 'Product not found.');
      const c = cats.find((x) => x.CategoryID === it.CategoryID);
      const sized = it.CategoryID === 40;
      return ok(res, { ...card(it), BusinessUnitID: bu.BusinessUnitID, BusinessUnitName: bu.BusinessUnitName, AllowDecimalQuantity: it.SubCategoryID === 43, IsSizeRequired: sized,
        ShortDescription: `${it.ItemName} – fresh from ${bu.BusinessUnitName}`, DetailDescription: sized ? '<p>100% cotton, <b>regular fit</b>.</p><ul><li>Machine wash</li><li>Breathable</li></ul><script>alert(1)</script>' : null,
        MetaTitle: null, MetaDescription: null, Tags: it.tags, ImageUrls: it.ImageUrl ? [it.ImageUrl, `/api/store/v1/media/q${it.ItemID}`, `/api/store/v1/media/r${it.ItemID}`] : [],
        Sizes: sized ? [{ SizeID: 1, SizeName: 'S' }, { SizeID: 2, SizeName: 'M' }, { SizeID: 3, SizeName: 'L' }] : [],
        CategoryName: c.CategoryName, SubCategoryName: c.subs.find(([s]) => s === it.SubCategoryID)[1],
        RelatedProducts: live((x) => x.SubCategoryID === it.SubCategoryID && x.ItemID !== it.ItemID).slice(0, 8).map(card) });
    }
    send(res, 404, {});
  }, 250);
}).listen(PORT, () => console.log(`mock store api on http://localhost:${PORT}`));
