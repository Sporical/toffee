const GALLERY_PHOTOS = [
  {
    src: 'assets/images/toffee-closeup-layers.jpg',
    alt: 'Close-up cross section of thick golden almond buttercrunch toffee',
    title: 'Buttercrunch Center',
    desc: 'Sweet cream butter caramel studded with roasted almonds.',
  },
  {
    src: 'assets/images/toffee-skillet-stack.jpg',
    alt: 'Stacked chocolate almond toffee pieces coated in crushed toasted almonds',
    title: 'Chocolate & Almond Coat',
    desc: 'Double-dipped in chocolate and pressed with crushed almonds.',
  },
  {
    src: 'assets/images/toffee-skillet-overhead.jpg',
    alt: 'Generous hand-broken chocolate almond toffee slabs in a skillet',
    title: 'Hand-Broken Slabs',
    desc: 'Thick, shareable pieces weighed to a full pound per tin.',
  },
  {
    src: 'assets/images/toffee-skillet-almonds.jpg',
    alt: 'Chocolate almond toffee arranged beside whole roasted almonds',
    title: 'Gift-Ready Tins',
    desc: 'Sealed fresh in 1 lb. tins topped with our gold seal.',
  },
];

document.addEventListener('DOMContentLoaded', () => {
  const footerYear = document.getElementById('footer-year');
  if (footerYear) footerYear.textContent = String(new Date().getFullYear());

  // Horizontal gallery scroll controls
  const strip = document.getElementById('gallery-strip');
  const prevBtn = document.getElementById('gallery-prev');
  const nextBtn = document.getElementById('gallery-next');

  if (strip && prevBtn && nextBtn) {
    const scrollAmount = () => Math.min(360, strip.clientWidth * 0.8);
    prevBtn.addEventListener('click', () => {
      strip.scrollBy({ left: -scrollAmount(), behavior: 'smooth' });
    });
    nextBtn.addEventListener('click', () => {
      strip.scrollBy({ left: scrollAmount(), behavior: 'smooth' });
    });
  }

  // Lightbox modal
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxDesc = document.getElementById('lightbox-desc');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  if (!lightbox) return;

  let activeIndex = 0;
  let lastTrigger = null;

  function renderLightbox() {
    const item = GALLERY_PHOTOS[activeIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    lightboxTitle.textContent = item.title;
    lightboxDesc.textContent = item.desc;
  }

  function openLightbox(index, trigger) {
    activeIndex = (index + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length;
    lastTrigger = trigger || null;
    renderLightbox();
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightboxClose.focus();
  }

  function closeLightbox() {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger) lastTrigger.focus();
  }

  document.querySelectorAll('[data-lightbox-index]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openLightbox(parseInt(btn.dataset.lightboxIndex, 10), btn);
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', () => {
    activeIndex = (activeIndex - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length;
    renderLightbox();
  });
  lightboxNext.addEventListener('click', () => {
    activeIndex = (activeIndex + 1) % GALLERY_PHOTOS.length;
    renderLightbox();
  });
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') lightboxPrev.click();
    if (e.key === 'ArrowRight') lightboxNext.click();
  });
});
