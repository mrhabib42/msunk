# MSUNK — Urban Style
Premium e-commerce storefront built with HTML5, CSS3, vanilla JavaScript (ES6), Bootstrap 5, Swiper.js, AOS and Font Awesome.

## Running it
No build step needed — it's a static site. Just open `index.html` in a browser, or serve the folder with any static server for the best experience (some browsers block certain features on the `file://` protocol):

```bash
npx serve .
# or
python3 -m http.server 8080
```

## Structure
```
Ecommerce-Store/
├── index.html            Homepage: hero slider, flash sale, categories, featured/best-seller rails, testimonials, FAQ
├── products.html         Full catalog with search, filters (category, price, rating, stock) and sorting
├── product-details.html  Dynamic product page — reads ?id= from the URL, gallery, options, tabs, reviews, related items
├── cart.html             Cart with qty controls, coupon codes, live totals (localStorage-backed)
├── checkout.html         Billing/shipping/payment form with validation + order confirmation modal
├── about.html            Brand story, values, team, stats
├── contact.html          Contact form + info cards + map
├── 404.html              Custom not-found page
├── robots.txt / sitemap.xml
├── css/
│   ├── style.css         Design tokens + all component styles
│   ├── responsive.css    Breakpoints: desktop / laptop / tablet / mobile / small mobile
│   └── animations.css    Keyframes + motion utility classes (respects prefers-reduced-motion)
├── js/
│   ├── products.js        Product catalog (single source of truth) + card rendering
│   ├── cart.js            Cart / Wishlist / QuickView / Toast — all localStorage-backed
│   ├── checkout.js        Checkout validation + order summary + place-order flow
│   ├── search.js          Debounced instant search dropdown
│   ├── slider.js           Swiper.js carousel setup (hero, testimonials, related products)
│   └── app.js             Shared behaviors: loader, nav, dark mode, reveal-on-scroll, FAQ, popups, back-to-top
└── assets/
    ├── logo/              SVG logo + favicon
    ├── images/ banners/ icons/  (reserved for custom exports)
```

## Notes
- **Product images** are served directly from Unsplash's CDN (`images.unsplash.com`), which is fast and reliable worldwide. Each product's category is matched to a curated, hand-verified photo (see `UNSPLASH_ASSETS` in `js/products.js`), and a global `onerror` handler in `js/app.js` automatically swaps in a guaranteed-working placeholder if any image ever fails to load — so nothing ever shows as a broken image icon.
- **Cart / Wishlist / Coupons / Theme** all persist in `localStorage`, so they survive a refresh.
- Try coupon codes **MSUNK10**, **WELCOME15**, or **FLASH20** on the cart page.
- All CSS/JS is hand-separated per the brief — no inline styles or inline scripts beyond small page-specific data wiring in each HTML file.
- Swap the Unsplash photo IDs in `js/products.js` (`UNSPLASH_ASSETS`) for your own hosted product photography before going to production, and replace the OpenStreetMap embed with your real store location.
