/* ==========================================================================
   MSUNK — slider.js
   Swiper.js instances: hero carousel, testimonials, PD gallery thumbs
   ========================================================================== */

function initHeroSwiper(){
  const el = document.querySelector('.hero-slider');
  if(!el || typeof Swiper === 'undefined') return;
  new Swiper('.hero-slider', {
    loop: true,
    speed: 900,
    autoplay: { delay: 5500, disableOnInteraction: false },
    effect: 'fade',
    fadeEffect: { crossFade: true },
    navigation: { nextEl: '.hero-slider .swiper-button-next', prevEl: '.hero-slider .swiper-button-prev' },
    pagination: { el: '.hero-slider .swiper-pagination', clickable: true },
  });
}

function initTestimonialSwiper(){
  const el = document.querySelector('.testi-swiper');
  if(!el || typeof Swiper === 'undefined') return;
  new Swiper('.testi-swiper', {
    loop: true,
    speed: 700,
    autoplay: { delay: 4500, disableOnInteraction: false },
    spaceBetween: 24,
    slidesPerView: 1,
    pagination: { el: '.testi-swiper .swiper-pagination', clickable: true },
    breakpoints: {
      768: { slidesPerView: 2 },
      1100: { slidesPerView: 3 }
    }
  });
}

function initRelatedSwiper(){
  const el = document.querySelector('.related-swiper');
  if(!el || typeof Swiper === 'undefined') return;
  new Swiper('.related-swiper', {
    speed: 600,
    spaceBetween: 22,
    slidesPerView: 1.3,
    navigation: { nextEl: '.related-swiper .swiper-button-next', prevEl: '.related-swiper .swiper-button-prev' },
    breakpoints: {
      560: { slidesPerView: 2.2 },
      900: { slidesPerView: 3.2 },
      1200: { slidesPerView: 4 }
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroSwiper();
  initTestimonialSwiper();
  initRelatedSwiper();
});
