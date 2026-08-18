/* ==========================================================================
   MSUNK — cart.js
   Cart + Wishlist + QuickView + Toast — all persisted to localStorage
   ========================================================================== */

const LS_CART = 'msunk_cart';
const LS_WISHLIST = 'msunk_wishlist';
const LS_RECENT = 'msunk_recent';
const LS_COUPON = 'msunk_coupon';

const TAX_RATE = 0.08;
const SHIPPING_FLAT = 6.99;
const FREE_SHIP_THRESHOLD = 120;

const COUPONS = {
  'MSUNK10': 0.10,
  'WELCOME15': 0.15,
  'FLASH20': 0.20
};

/* ---------------- Toast ---------------- */
const Toast = {
  show(message, type = 'ok'){
    let stack = document.querySelector('.toast-stack');
    if(!stack){
      stack = document.createElement('div');
      stack.className = 'toast-stack';
      document.body.appendChild(stack);
    }
    const t = document.createElement('div');
    t.className = 'toast' + (type === 'err' ? ' err' : '');
    t.innerHTML = `<i class="fa-solid ${type === 'err' ? 'fa-circle-exclamation' : 'fa-circle-check'}"></i><span>${message}</span>`;
    stack.appendChild(t);
    requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => {
      t.classList.remove('show');
      setTimeout(() => t.remove(), 400);
    }, 3000);
  }
};

/* ---------------- Cart ---------------- */
const Cart = {
  get(){
    try { return JSON.parse(localStorage.getItem(LS_CART)) || []; }
    catch(e){ return []; }
  },
  save(items){
    localStorage.setItem(LS_CART, JSON.stringify(items));
    Cart.updateBadge();
    document.dispatchEvent(new CustomEvent('cart:updated'));
  },
  add(productId, qty = 1, opts = {}){
    const items = Cart.get();
    const key = `${productId}-${opts.color||''}-${opts.size||''}`;
    const existing = items.find(i => i.key === key);
    if(existing){
      existing.qty += qty;
    } else {
      items.push({ key, productId, qty, color: opts.color || '', size: opts.size || '' });
    }
    Cart.save(items);
    const prod = typeof Catalog !== 'undefined' ? Catalog.byId(productId) : null;
    Toast.show(`${prod ? prod.name : 'Item'} added to cart`);
    Cart.bumpBadge();
  },
  updateQty(key, qty){
    let items = Cart.get();
    items = items.map(i => i.key === key ? { ...i, qty: Math.max(1, qty) } : i);
    Cart.save(items);
  },
  remove(key){
    const items = Cart.get().filter(i => i.key !== key);
    Cart.save(items);
    Toast.show('Item removed from cart', 'err');
  },
  clear(){
    Cart.save([]);
    localStorage.removeItem(LS_COUPON);
  },
  count(){
    return Cart.get().reduce((sum, i) => sum + i.qty, 0);
  },
  lines(){
    return Cart.get().map(i => {
      const product = typeof Catalog !== 'undefined' ? Catalog.byId(i.productId) : null;
      return { ...i, product };
    }).filter(l => l.product);
  },
  subtotal(){
    return Cart.lines().reduce((sum, l) => sum + l.product.price * l.qty, 0);
  },
  couponDiscountRate(){
    const code = localStorage.getItem(LS_COUPON);
    return code && COUPONS[code] ? COUPONS[code] : 0;
  },
  applyCoupon(code){
    code = code.trim().toUpperCase();
    if(COUPONS[code]){
      localStorage.setItem(LS_COUPON, code);
      Toast.show(`Coupon "${code}" applied — ${COUPONS[code]*100}% off`);
      return true;
    }
    Toast.show('Invalid coupon code', 'err');
    return false;
  },
  removeCoupon(){
    localStorage.removeItem(LS_COUPON);
  },
  totals(){
    const subtotal = Cart.subtotal();
    const discount = subtotal * Cart.couponDiscountRate();
    const afterDiscount = subtotal - discount;
    const shipping = (afterDiscount >= FREE_SHIP_THRESHOLD || afterDiscount === 0) ? 0 : SHIPPING_FLAT;
    const tax = afterDiscount * TAX_RATE;
    const total = afterDiscount + shipping + tax;
    return { subtotal, discount, shipping, tax, total, couponCode: localStorage.getItem(LS_COUPON) || null };
  },
  updateBadge(){
    document.querySelectorAll('.js-cart-count').forEach(el => { el.textContent = Cart.count(); });
  },
  bumpBadge(){
    document.querySelectorAll('.js-cart-count').forEach(el => {
      el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
    });
  }
};

/* ---------------- Wishlist ---------------- */
const Wishlist = {
  get(){
    try { return JSON.parse(localStorage.getItem(LS_WISHLIST)) || []; }
    catch(e){ return []; }
  },
  save(ids){
    localStorage.setItem(LS_WISHLIST, JSON.stringify(ids));
    Wishlist.updateBadge();
  },
  has(id){ return Wishlist.get().includes(Number(id)); },
  toggle(id){
    id = Number(id);
    let ids = Wishlist.get();
    if(ids.includes(id)){
      ids = ids.filter(x => x !== id);
      Toast.show('Removed from wishlist');
    } else {
      ids.push(id);
      Toast.show('Added to wishlist');
    }
    Wishlist.save(ids);
    document.querySelectorAll(`[data-id="${id}"] .wish-btn`).forEach(b => b.classList.toggle('active'));
    document.querySelectorAll(`.pd-wish[data-id="${id}"]`).forEach(b => b.classList.toggle('active'));
  },
  updateBadge(){
    document.querySelectorAll('.js-wishlist-count').forEach(el => { el.textContent = Wishlist.get().length; });
  }
};

/* ---------------- Recently viewed ---------------- */
const Recent = {
  push(id){
    let ids = Recent.get().filter(x => x !== id);
    ids.unshift(id);
    ids = ids.slice(0, 8);
    localStorage.setItem(LS_RECENT, JSON.stringify(ids));
  },
  get(){
    try { return JSON.parse(localStorage.getItem(LS_RECENT)) || []; }
    catch(e){ return []; }
  }
};

/* ---------------- Quick View modal ---------------- */
const QuickView = {
  open(id){
    const prod = Catalog.byId(id);
    if(!prod) return;
    let overlay = document.getElementById('quickview-overlay');
    if(!overlay){
      overlay = document.createElement('div');
      overlay.id = 'quickview-overlay';
      overlay.className = 'popup-overlay';
      document.body.appendChild(overlay);
    }
    overlay.innerHTML = `
      <div class="popup-box" style="grid-template-columns:1fr 1fr;">
        <div class="popup-img"><img src="${prod.image}" alt="${prod.name}"></div>
        <div class="popup-content">
          <button class="popup-close" onclick="QuickView.close()"><i class="fa-solid fa-xmark"></i></button>
          <span class="p-cat">${prod.subcategory}</span>
          <h3 style="margin:8px 0;">${prod.name}</h3>
          <div class="p-rating"><span class="stars">${Catalog.stars(prod.rating)}</span> ${prod.rating} (${prod.reviews} reviews)</div>
          <div class="p-price-row" style="margin:14px 0;"><span class="p-price" style="font-size:22px;">$${prod.price.toFixed(2)}</span>${prod.oldPrice ? `<span class="p-price-old">$${prod.oldPrice.toFixed(2)}</span>` : ''}</div>
          <p style="color:var(--steel); font-size:14px; margin-bottom:18px;">${prod.description}</p>
          <div style="display:flex; gap:10px;">
            <button class="btn btn-primary" onclick="Cart.add(${prod.id},1); QuickView.close();"><i class="fa-solid fa-bag-shopping"></i> Add to Cart</button>
            <a class="btn btn-outline" href="product-details.html?id=${prod.id}">View Full Details</a>
          </div>
        </div>
      </div>`;
    overlay.classList.add('show');
  },
  close(){
    const overlay = document.getElementById('quickview-overlay');
    if(overlay) overlay.classList.remove('show');
  }
};

document.addEventListener('DOMContentLoaded', () => {
  Cart.updateBadge();
  Wishlist.updateBadge();
});
