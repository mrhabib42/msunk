/* ==========================================================================
   MSUNK — search.js
   Debounced instant search (navbar dropdown) + products.html search wiring
   ========================================================================== */

function debounce(fn, delay = 250){
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

function initNavSearch(){
  const form = document.getElementById('nav-search-form');
  const input = document.getElementById('nav-search-input');
  const toggleBtn = document.getElementById('search-toggle-btn');
  const suggestBox = document.getElementById('search-suggestions');
  if(!form || !input) return;

  toggleBtn.addEventListener('click', (e) => {
    e.preventDefault();
    form.classList.toggle('open');
    if(form.classList.contains('open')) input.focus();
    else suggestBox.classList.remove('show');
  });

  const runSearch = debounce(() => {
    const term = input.value.trim();
    if(term.length < 2){ suggestBox.classList.remove('show'); return; }
    const results = Catalog.search(term).slice(0, 6);
    if(!results.length){
      suggestBox.innerHTML = `<div class="suggest-empty">No products match "${term}"</div>`;
    } else {
      suggestBox.innerHTML = results.map(p => `
        <a href="product-details.html?id=${p.id}" class="suggest-item">
          <img src="${p.image}" alt="${p.name}">
          <div>
            <div class="s-name">${p.name}</div>
            <div class="s-cat">${p.category} • $${p.price.toFixed(2)}</div>
          </div>
        </a>`).join('') + `<a href="products.html?q=${encodeURIComponent(term)}" class="suggest-item" style="justify-content:center; font-weight:600;">See all results →</a>`;
    }
    suggestBox.classList.add('show');
  }, 220);

  input.addEventListener('input', runSearch);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const term = input.value.trim();
    if(term) window.location.href = `products.html?q=${encodeURIComponent(term)}`;
  });
  document.addEventListener('click', (e) => {
    if(!form.contains(e.target)) suggestBox.classList.remove('show');
  });
}

document.addEventListener('DOMContentLoaded', initNavSearch);
