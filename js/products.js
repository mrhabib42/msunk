/* ==========================================================================
   MSUNK — products.js
   Data fetched live from DummyJSON (https://dummyjson.com/products)
   ========================================================================== */

const API_BASE = 'https://dummyjson.com';

/* ---- Category display metadata (icon + friendly label) ---- */
/* NOTE: No apostrophes in labels — they'd break inline JS onclick strings */
const CAT_META = {
  'beauty':              { icon: 'fa-solid fa-pump-soap',             label: 'Beauty' },
  'fragrances':          { icon: 'fa-solid fa-spray-can-sparkles',    label: 'Fragrances' },
  'furniture':           { icon: 'fa-solid fa-couch',                 label: 'Furniture' },
  'groceries':           { icon: 'fa-solid fa-basket-shopping',       label: 'Groceries' },
  'home-decoration':     { icon: 'fa-solid fa-house-chimney',         label: 'Home Decor' },
  'kitchen-accessories': { icon: 'fa-solid fa-utensils',              label: 'Kitchen' },
  'laptops':             { icon: 'fa-solid fa-laptop',                label: 'Laptops' },
  'mens-shirts':         { icon: 'fa-solid fa-shirt',                 label: 'Mens Shirts' },
  'mens-shoes':          { icon: 'fa-solid fa-shoe-prints',           label: 'Mens Shoes' },
  'mens-watches':        { icon: 'fa-solid fa-clock',                 label: 'Mens Watches' },
  'skin-care':           { icon: 'fa-solid fa-face-smile',            label: 'Skincare' },
  'smartphones':         { icon: 'fa-solid fa-mobile-screen-button',  label: 'Smartphones' },
  'sports-accessories':  { icon: 'fa-solid fa-dumbbell',              label: 'Sports' },
  'sunglasses':          { icon: 'fa-solid fa-glasses',               label: 'Sunglasses' },
  'tablets':             { icon: 'fa-solid fa-tablet-screen-button',  label: 'Tablets' },
  'tops':                { icon: 'fa-solid fa-shirt',                 label: 'Tops' },
  'womens-bags':         { icon: 'fa-solid fa-bag-shopping',          label: 'Womens Bags' },
  'womens-dresses':      { icon: 'fa-solid fa-person-dress',          label: 'Womens Dresses' },
  'womens-jewellery':    { icon: 'fa-solid fa-gem',                   label: 'Jewellery' },
  'womens-shoes':        { icon: 'fa-solid fa-shoe-prints',           label: 'Womens Shoes' },
  'womens-watches':      { icon: 'fa-solid fa-clock',                 label: 'Womens Watches' },
};

/* Categories to EXCLUDE from the store (broken/incomplete in API) */
const EXCLUDED_CATS = new Set(['motorcycle', 'vehicle', 'mobile-accessories']);


/* ---- Transform DummyJSON product → internal format ---- */
function transformProduct(p) {
  const reviewCount = (p.reviews && p.reviews.length) ? p.reviews.length : (Math.floor(p.id * 7.3) % 180) + 12;
  const disc = Math.round(p.discountPercentage || 0);
  const oldPrice = disc > 0 ? Math.round(p.price / (1 - disc / 100) * 10) / 10 : null;
  const meta = CAT_META[p.category] || { icon: 'fa-solid fa-tag', label: p.category };
  const label = meta.label;

  return {
    id:           p.id,
    name:         p.title,
    brand:        p.brand || 'MSUNK',
    category:     label,           // friendly name used everywhere
    categorySlug: p.category,      // raw slug for API queries
    subcategory:  label,
    price:        p.price,
    oldPrice:     oldPrice,
    discount:     disc,
    rating:       Math.round(p.rating * 10) / 10,
    reviews:      reviewCount,
    stock:        p.stock,
    isNew:        p.id % 5 === 0,
    isFeatured:   p.id % 3 === 0,
    isBestSeller: p.rating >= 4.5 && reviewCount > 20,
    colors:       [{ name: 'default', hex: '#0B0C0E' }],
    sizes:        ['One Size'],
    description:  p.description,
    code:         p.sku || `PR-${String(p.id).padStart(3, '0')}`,
    image:        p.thumbnail,
    imageAlt:     (p.images && p.images[1]) ? p.images[1] : p.thumbnail,
    gallery:      p.images && p.images.length ? p.images : [p.thumbnail],
    tags:         p.tags || [],
    createdRank:  p.id
  };
}

/* ==========================================================================
   Catalog — async singleton
   ========================================================================== */
const Catalog = {
  _products:   [],
  _categories: [],
  _promise:    null,

  /* Call this before using any data — returns a Promise */
  ready() {
    if (this._promise) return this._promise;
    this._promise = fetch(`${API_BASE}/products?limit=194`)
      .then(r => { if (!r.ok) throw new Error('API error'); return r.json(); })
      .then(data => {
        /* Filter out excluded categories before transforming */
        const filtered = data.products.filter(p => !EXCLUDED_CATS.has(p.category));
        this._products = filtered.map(transformProduct);

        /* Build category list — one entry per unique category */
        const seen = {};
        this._products.forEach(p => {
          if (!seen[p.categorySlug]) {
            const meta = CAT_META[p.categorySlug] || { icon: 'fa-solid fa-tag', label: p.category };
            seen[p.categorySlug] = {
              slug:  p.categorySlug,
              name:  meta.label,
              icon:  meta.icon,
              image: p.image,
              count: 0
            };
          }
          seen[p.categorySlug].count++;
        });
        this._categories = Object.values(seen);
        return this;
      })
      .catch(err => {
        console.error('MSUNK: Failed to load products from API.', err);
        return this;
      });
    return this._promise;
  },


  all()            { return this._products; },
  categories()     { return this._categories; },
  byId(id)         { return this._products.find(p => p.id === Number(id)); },
  byCategory(cat)  { return this._products.filter(p => p.category === cat || p.categorySlug === cat); },
  featured()       { return this._products.filter(p => p.isFeatured); },
  bestSellers()    { return this._products.filter(p => p.isBestSeller); },
  newArrivals()    { return this._products.filter(p => p.isNew); },
  related(product, count = 4) {
    return this._products
      .filter(p => p.id !== product.id && p.category === product.category)
      .slice(0, count);
  },
  search(term) {
    term = (term || '').trim().toLowerCase();
    if (!term) return [];
    return this._products.filter(p =>
      p.name.toLowerCase().includes(term) ||
      (p.brand || '').toLowerCase().includes(term) ||
      p.category.toLowerCase().includes(term)
    );
  },
  stars(rating) {
    const full = Math.round(rating);
    return '★★★★★☆☆☆☆☆'.slice(5 - full, 10 - full);
  }
};

/* ==========================================================================
   Product card HTML
   ========================================================================== */
function productCardHTML(prod) {
  const wishlist    = (typeof Wishlist !== 'undefined') && Wishlist.has(prod.id);
  const oldPriceHTML = prod.oldPrice
    ? `<span class="p-price-old">$${prod.oldPrice.toFixed(2)}</span><span class="p-discount">-${prod.discount}%</span>`
    : '';
  const tags = [];
  if (prod.isNew)      tags.push('<span class="p-tag new">NEW</span>');
  if (prod.discount)   tags.push('<span class="p-tag sale">-' + prod.discount + '%</span>');
  if (prod.stock <= 5) tags.push('<span class="p-tag low">LOW STOCK</span>');

  return `
  <div class="p-card reveal" data-id="${prod.id}" data-category="${prod.category}" data-price="${prod.price}">
    <div class="p-media">
      <a href="product-details.html?id=${prod.id}">
        <img class="img-a" src="${prod.image}" alt="${prod.name}" loading="lazy" onerror="this.src='https://via.placeholder.com/400x500?text=No+Image'">
        <img class="img-b" src="${prod.imageAlt}" alt="${prod.name} alternate view" loading="lazy" onerror="this.src='https://via.placeholder.com/400x500?text=No+Image'">
      </a>
      <div class="p-tags">${tags.join('')}</div>
      <span class="p-code">${prod.code}</span>
      <div class="p-quick">
        <button class="wish-btn ${wishlist ? 'active' : ''}" title="Add to wishlist" onclick="Wishlist.toggle(${prod.id}); event.stopPropagation();"><i class="fa-solid fa-heart"></i></button>
        <button title="Quick view" onclick="QuickView && QuickView.open(${prod.id}); event.stopPropagation();"><i class="fa-solid fa-eye"></i></button>
        <a href="product-details.html?id=${prod.id}" title="View details"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>
      </div>
    </div>
    <div class="p-body">
      <span class="p-cat">${prod.category}</span>
      <h4 class="p-name"><a href="product-details.html?id=${prod.id}">${prod.name}</a></h4>
      <div class="p-rating"><span class="stars">${Catalog.stars(prod.rating)}</span> ${prod.rating} (${prod.reviews})</div>
      <div class="p-price-row"><span class="p-price">$${prod.price.toFixed(2)}</span>${oldPriceHTML}</div>
      <button class="p-addcart" onclick="Cart.add(${prod.id},1); this.classList.add('added'); this.innerHTML='<i class=\\'fa-solid fa-check\\'></i> Added'; setTimeout(()=>{this.classList.remove('added'); this.innerHTML='<i class=\\'fa-solid fa-bag-shopping\\'></i> Add to Cart';},1400);">
        <i class="fa-solid fa-bag-shopping"></i> Add to Cart
      </button>
    </div>
  </div>`;
}

function renderGrid(containerId, products) {
  const el = document.getElementById(containerId);
  if (!el) return;
  if (!products || !products.length) {
    el.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">
      <i class="fa-solid fa-box-open"></i>
      <h3>No products found</h3>
      <p>Try adjusting your filters or search term.</p>
      <button class="btn btn-primary" onclick="location.reload()">Reset</button>
    </div>`;
    return;
  }
  el.innerHTML = products.map(productCardHTML).join('');
  if (window.AOS) AOS.refreshHard();
  if (window.initReveal) window.initReveal();
}

/* ---- Expose a legacy PRODUCTS array for any code that still needs it ---- */
/* Populated after Catalog.ready() resolves */
let PRODUCTS = [];
Catalog.ready().then(() => { PRODUCTS = Catalog.all(); });