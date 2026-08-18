/* ==========================================================================
   MSUNK — app.js
   Global site behaviors shared across every page
   ========================================================================== */

/* ---------------- Universal image fallback ----------------
   If any <img> on the site ever fails to load (network hiccup, blocked CDN,
   ad-blocker, etc.), swap it for a guaranteed-working placeholder instead of
   leaving a broken-image icon. 'error' doesn't bubble, so we listen in the
   capture phase on the document. */
document.addEventListener('error', function (e) {
  const el = e.target;
  if (el.tagName === 'IMG' && !el.dataset.fallbackApplied) {
    el.dataset.fallbackApplied = '1';
    const seed = encodeURIComponent(el.alt || el.src || Math.random().toString(36).slice(2));
    el.src = `https://picsum.photos/seed/${seed}/700/860`;
  }
}, true);

/* ---------------- Page loader ---------------- */
window.addEventListener('load', () => {
  const loader = document.getElementById('page-loader');
  if(loader){
    setTimeout(() => loader.classList.add('hidden'), 500);
  }
});

/* ---------------- Sticky navbar shadow ---------------- */
function initNavbarScroll(){
  const nav = document.getElementById('navbar');
  if(!nav) return;
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 12);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ---------------- Mobile drawer ---------------- */
function initMobileDrawer(){
  const toggle = document.getElementById('mobile-toggle');
  const drawer = document.getElementById('mobile-drawer');
  const close = document.getElementById('mobile-close');
  const overlay = drawer ? drawer.querySelector('.mobile-drawer-overlay') : null;
  if(!toggle || !drawer) return;

  // Clone the brand logo and prepend it to the mobile drawer panel
  const panel = drawer.querySelector('.mobile-drawer-panel');
  const brand = document.querySelector('.navbar .brand');
  if(panel && brand) {
    const brandClone = brand.cloneNode(true);
    brandClone.classList.add('drawer-brand');
    
    // Create a header container inside the drawer panel
    const header = document.createElement('div');
    header.className = 'drawer-header-custom';
    header.style.display = 'flex';
    header.style.alignItems = 'center';
    header.style.justifyContent = 'space-between';
    header.style.marginBottom = '24px';
    header.style.paddingBottom = '16px';
    header.style.borderBottom = '1px solid var(--line)';
    
    // Position elements
    brandClone.style.display = 'flex';
    if(close) {
      close.style.margin = '0';
      header.appendChild(brandClone);
      header.appendChild(close);
    } else {
      header.appendChild(brandClone);
    }
    panel.insertBefore(header, panel.firstChild);
  }

  const open = () => drawer.classList.add('open');
  const shut = () => drawer.classList.remove('open');
  toggle.addEventListener('click', open);
  if(close) close.addEventListener('click', shut);
  if(overlay) overlay.addEventListener('click', shut);
}

/* ---------------- Dark mode ---------------- */
function initThemeToggle(){
  const btns = document.querySelectorAll('.theme-toggle-btn');
  const root = document.documentElement;
  const saved = localStorage.getItem('msunk_theme');
  if(saved === 'dark') applyDark(true);

  function applyDark(on){
    if(on){
      root.style.setProperty('--paper', '#121316');
      root.style.setProperty('--paper-dim', '#1B1D22');
      root.style.setProperty('--ink', '#FAFAF8');
      root.style.setProperty('--ink-soft', '#E7E7E5');
      root.style.setProperty('--line', '#2B2D33');
      document.body.style.background = '#121316';
      document.body.classList.add('dark-mode');
    } else {
      root.style.removeProperty('--paper');
      root.style.removeProperty('--paper-dim');
      root.style.removeProperty('--ink');
      root.style.removeProperty('--ink-soft');
      root.style.removeProperty('--line');
      document.body.style.background = '';
      document.body.classList.remove('dark-mode');
    }
    btns.forEach(b => b.innerHTML = on ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>');
  }

  btns.forEach(btn => {
    btn.innerHTML = saved === 'dark' ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
    btn.addEventListener('click', () => {
      const isDark = !document.body.classList.contains('dark-mode');
      applyDark(isDark);
      localStorage.setItem('msunk_theme', isDark ? 'dark' : 'light');
    });
  });
}

/* ---------------- Back to top ---------------- */
function initBackToTop(){
  const btn = document.getElementById('back-to-top');
  if(!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('show', window.scrollY > 500);
  }, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ---------------- Reveal on scroll (IntersectionObserver) ---------------- */
window.initReveal = function(){
  const items = document.querySelectorAll('.reveal:not(.in)');
  if(!items.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  items.forEach(el => io.observe(el));
};

/* ---------------- Button ripple ---------------- */
function initRipple(){
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.ripple');
    if(!btn) return;
    const circle = document.createElement('span');
    const d = Math.max(btn.clientWidth, btn.clientHeight);
    circle.className = 'ripple-circle';
    circle.style.width = circle.style.height = d + 'px';
    const rect = btn.getBoundingClientRect();
    circle.style.left = (e.clientX - rect.left - d/2) + 'px';
    circle.style.top = (e.clientY - rect.top - d/2) + 'px';
    btn.appendChild(circle);
    setTimeout(() => circle.remove(), 650);
  });
}

/* ---------------- FAQ accordion ---------------- */
function initFAQ(){
  document.querySelectorAll('.faq-item').forEach(item => {
    const q = item.querySelector('.faq-q');
    const a = item.querySelector('.faq-a');
    if(!q || !a) return;
    q.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      item.parentElement.querySelectorAll('.faq-item').forEach(i => {
        i.classList.remove('open');
        i.querySelector('.faq-a').style.maxHeight = null;
      });
      if(!isOpen){
        item.classList.add('open');
        a.style.maxHeight = a.scrollHeight + 'px';
      }
    });
  });
}

/* ---------------- Countdown timer (flash sale) ---------------- */
function initCountdown(){
  const el = document.getElementById('flash-countdown');
  if(!el) return;
  let end = localStorage.getItem('msunk_flash_end');
  if(!end || Number(end) < Date.now()){
    end = Date.now() + 1000 * 60 * 60 * 30; // 30 hours from first visit
    localStorage.setItem('msunk_flash_end', end);
  }
  end = Number(end);

  function tick(){
    const diff = Math.max(0, end - Date.now());
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    el.querySelector('.t-h').textContent = String(h).padStart(2,'0');
    el.querySelector('.t-m').textContent = String(m).padStart(2,'0');
    el.querySelector('.t-s').textContent = String(s).padStart(2,'0');
    if(diff <= 0) clearInterval(timer);
  }
  tick();
  const timer = setInterval(tick, 1000);
}

/* ---------------- Newsletter popup (once per session) ---------------- */
function initNewsletterPopup(){
  const overlay = document.getElementById('newsletter-popup');
  if(!overlay) return;
  if(sessionStorage.getItem('msunk_popup_shown')) return;

  setTimeout(() => {
    overlay.classList.add('show');
    sessionStorage.setItem('msunk_popup_shown', '1');
  }, 6000);

  overlay.querySelectorAll('.popup-close, .popup-overlay').forEach(el => {
    el.addEventListener('click', (e) => { if(e.target === el) overlay.classList.remove('show'); });
  });
  const closeBtn = overlay.querySelector('.popup-close');
  if(closeBtn) closeBtn.addEventListener('click', () => overlay.classList.remove('show'));

  const form = overlay.querySelector('form');
  if(form){
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      overlay.classList.remove('show');
      Toast.show('Welcome to MSUNK — check your inbox for 15% off!');
    });
  }
}

/* ---------------- Cursor fx — DISABLED (using default browser cursor) ---------------- */
function initCursorFx(){
  return; // disabled — keep default system cursor
}

/* ---------------- Counter animation (stat strips) ---------------- */
function initCounters(){
  const counters = document.querySelectorAll('[data-count]');
  if(!counters.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(!entry.isIntersecting) return;
      const el = entry.target;
      const target = Number(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      let cur = 0;
      const step = Math.max(1, Math.ceil(target / 60));
      const timer = setInterval(() => {
        cur += step;
        if(cur >= target){ cur = target; clearInterval(timer); }
        el.textContent = cur.toLocaleString() + suffix;
      }, 24);
      io.unobserve(el);
    });
  }, { threshold: 0.4 });
  counters.forEach(c => io.observe(c));
}

/* ---------------- Load partial header/footer includes not used —
   header/footer are inlined per-page for simplicity & SEO crawlability ---------------- */

document.addEventListener('DOMContentLoaded', () => {
  initNavbarScroll();
  initMobileDrawer();
  initThemeToggle();
  initBackToTop();
  initRipple();
  initFAQ();
  initCountdown();
  initNewsletterPopup();
  initCursorFx();
  initCounters();
  window.initReveal();
});
