/* ==========================================================================
   MSUNK — footer.js
   Injects the shared site footer into every <footer> element on the page.
   Include this script AFTER products.js so Catalog.categories() is available.
   ========================================================================== */

(function () {
  const FOOTER_HTML = `
  <div class="container">
    <div class="foot-grid">

      <!-- Brand -->
      <div class="foot-col foot-brand">
        <a href="index.html" class="brand">
          <svg class="brand-mark" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="44" height="44" rx="12" fill="#fff" fill-opacity=".08"/>
            <path d="M9 32V13l13 12 13-12v19" stroke="#FF5A1F" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          </svg>
          <span class="brand-word" style="color:#fff;">MSUNK</span>
        </a>
        <p>A premium urban style brand for people who move with intent. Real products, real quality.</p>
        <div class="foot-social">
          <a href="#" aria-label="Instagram"><i class="fa-brands fa-instagram"></i></a>
          <a href="#" aria-label="TikTok"><i class="fa-brands fa-tiktok"></i></a>
          <a href="#" aria-label="Twitter/X"><i class="fa-brands fa-x-twitter"></i></a>
          <a href="#" aria-label="YouTube"><i class="fa-brands fa-youtube"></i></a>
        </div>
      </div>

      <!-- Quick Links -->
      <div class="foot-col">
        <h5>Quick Links</h5>
        <a href="index.html">Home</a>
        <a href="products.html">Shop All</a>
        <a href="about.html">About Us</a>
        <a href="contact.html">Contact</a>
        <a href="cart.html">Cart</a>
      </div>

      <!-- Categories (populated dynamically) -->
      <div class="foot-col" id="footer-cats">
        <h5>Categories</h5>
        <a href="products.html">All Products</a>
      </div>

      <!-- Support -->
      <div class="foot-col">
        <h5>Support</h5>
        <a href="contact.html">Help Center</a>
        <a href="contact.html">Shipping Info</a>
        <a href="contact.html">Returns &amp; Refunds</a>
        <a href="contact.html">Size Guide</a>
      </div>

      <!-- Contact / Visit -->
      <div class="foot-col foot-newsletter-col">
        <h5>Visit Us</h5>
        <ul class="foot-contact">
          <li><i class="fa-solid fa-location-dot"></i> 23 Caspian Drive, Derby, DE24 1AG</li>
          <li><i class="fa-solid fa-phone"></i> +44 7940 547655</li>
          <li><i class="fa-solid fa-envelope"></i> msunkstore@gmail.com</li>
        </ul>
        <div class="foot-map">
          <iframe
            src="https://www.openstreetmap.org/export/embed.html?bbox=-1.4700%2C52.8930%2C-1.4300%2C52.9170&layer=mapnik&marker=52.9050%2C-1.4500"
            width="100%" height="120" style="border:0;" loading="lazy"
            title="MSUNK store location map">
          </iframe>
        </div>
      </div>

    </div><!-- /foot-grid -->

    <div class="foot-bottom">
      <span>&copy; 2026 MSUNK. All rights reserved.</span>
      <div class="foot-pay">
        <i class="fa-brands fa-cc-visa"></i>
        <i class="fa-brands fa-cc-mastercard"></i>
        <i class="fa-brands fa-cc-paypal"></i>
        <i class="fa-brands fa-cc-apple-pay"></i>
      </div>
    </div>
  </div>`;

  /* Inject footer HTML into every <footer> on the page */
  function injectFooter() {
    document.querySelectorAll('footer').forEach(el => {
      el.innerHTML = FOOTER_HTML;
    });
  }

  /* Populate the categories column from API data */
  function populateCategories() {
    const catCol = document.getElementById('footer-cats');
    if (!catCol || typeof Catalog === 'undefined') return;

    Catalog.ready().then(() => {
      const cats = Catalog.categories().slice(0, 8); // max 8 in footer
      if (!cats.length) return;
      let html = '<h5>Categories</h5>';
      cats.forEach(c => {
        html += `<a href="products.html?category=${encodeURIComponent(c.name)}">${c.name}</a>`;
      });
      catCol.innerHTML = html;
    });
  }

  /* Run on DOM ready */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { injectFooter(); populateCategories(); });
  } else {
    injectFooter();
    populateCategories();
  }
})();
