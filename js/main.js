/* ═══════════════════════════════════════════════
   SMART PHOTOGRAPHY — main.js
   Nav · Slideshow · Portfolio · Lightbox ·
   Testimonials · Booking · Stats counter · Reveal
═══════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ─── NAV ─── */
  const nav     = document.getElementById('nav');
  const burger  = document.getElementById('burger');
  const navLinks = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  burger.addEventListener('click', () => {
    burger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });

  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      burger.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });

  /* ─── HERO SLIDESHOW ─── */
  const slides     = document.querySelectorAll('.slide');
  const dots       = document.querySelectorAll('.dot');
  let current      = 0;
  let slideTimer;

  function goToSlide(idx) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = (idx + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
  }

  function nextSlide() { goToSlide(current + 1); }

  function startSlideshow() {
    slideTimer = setInterval(nextSlide, 5000);
  }

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      clearInterval(slideTimer);
      goToSlide(+dot.dataset.index);
      startSlideshow();
    });
  });

  startSlideshow();

  /* ─── PORTFOLIO FILTER ─── */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const portfolioItems = document.querySelectorAll('.portfolio-item');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;
      portfolioItems.forEach(item => {
        if (filter === 'all' || item.dataset.category === filter) {
          item.classList.remove('hidden');
          item.style.animation = 'fadeUp .5s ease both';
        } else {
          item.classList.add('hidden');
        }
      });
    });
  });

  /* ─── LIGHTBOX ─── */
  const lightbox       = document.getElementById('lightbox');
  const lightboxImg    = document.getElementById('lightboxImg');
  const lightboxCap    = document.getElementById('lightboxCaption');
  const lightboxClose  = document.getElementById('lightboxClose');
  const lightboxPrev   = document.getElementById('lightboxPrev');
  const lightboxNext   = document.getElementById('lightboxNext');

  let lightboxImages = []; // [{src, caption}]
  let lightboxIdx    = 0;

  function openLightbox(src, caption, idx) {
    lightboxImg.src    = src;
    lightboxCap.textContent = caption || '';
    lightboxIdx        = idx;
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightboxImg.src = '';
    document.body.style.overflow = '';
  }

  function showLightboxAt(idx) {
    lightboxIdx = (idx + lightboxImages.length) % lightboxImages.length;
    const item  = lightboxImages[lightboxIdx];
    lightboxImg.src = item.src;
    lightboxCap.textContent = item.caption;
  }

  // Collect all zoom buttons
  document.querySelectorAll('.portfolio-zoom').forEach((btn, idx) => {
    lightboxImages.push({ src: btn.dataset.src, caption: btn.dataset.caption });
    btn.addEventListener('click', e => {
      e.stopPropagation();
      openLightbox(btn.dataset.src, btn.dataset.caption, idx);
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
  lightboxPrev.addEventListener('click', () => showLightboxAt(lightboxIdx - 1));
  lightboxNext.addEventListener('click', () => showLightboxAt(lightboxIdx + 1));

  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape')      closeLightbox();
    if (e.key === 'ArrowLeft')   showLightboxAt(lightboxIdx - 1);
    if (e.key === 'ArrowRight')  showLightboxAt(lightboxIdx + 1);
  });

  /* ─── TESTIMONIALS SLIDER ─── */
  const track  = document.getElementById('testimonialTrack');
  const cards  = document.querySelectorAll('.testimonial-card');
  const tPrev  = document.getElementById('tPrev');
  const tNext  = document.getElementById('tNext');
  let tIdx     = 0;

  function getVisible() {
    return window.innerWidth < 768 ? 1 : 3;
  }

  function moveTestimonials() {
    const cardWidth  = cards[0].offsetWidth;
    const gapPx      = 24; // 1.5rem
    const vis        = getVisible();
    const max        = cards.length - vis;
    tIdx = Math.min(Math.max(tIdx, 0), max);
    const offset     = tIdx * (cardWidth + gapPx);
    track.style.transform = `translateX(-${offset}px)`;
  }

  tPrev.addEventListener('click', () => { tIdx--; moveTestimonials(); });
  tNext.addEventListener('click', () => { tIdx++; moveTestimonials(); });
  window.addEventListener('resize', moveTestimonials, { passive: true });

  /* ─── STATS COUNTER ─── */
  const statNums = document.querySelectorAll('.stat-num');
  let counted    = false;

  function animateCount(el) {
    const target = +el.dataset.target;
    const dur    = 1800;
    const step   = 16;
    const inc    = target / (dur / step);
    let curr     = 0;

    const timer = setInterval(() => {
      curr = Math.min(curr + inc, target);
      el.textContent = Math.floor(curr);
      if (curr >= target) clearInterval(timer);
    }, step);
  }

  /* ─── SCROLL REVEAL + STATS TRIGGER ─── */
  const revealEls = document.querySelectorAll('[data-reveal]');
  const statsBar  = document.querySelector('.stats-bar');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealEls.forEach(el => observer.observe(el));

  // Add data-reveal to key sections automatically
  document.querySelectorAll('.section-header, .portfolio-item, .package-card, .testimonial-card, .contact-item, .about-text > *, .pillar-icon').forEach(el => {
    if (!el.hasAttribute('data-reveal')) {
      el.setAttribute('data-reveal', '');
      observer.observe(el);
    }
  });

  // Stats counter trigger
  const statsObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !counted) {
      counted = true;
      statNums.forEach(animateCount);
    }
  }, { threshold: 0.5 });

  if (statsBar) statsObserver.observe(statsBar);

  /* ─── BOOKING FORM ─── */
  const bookingForm    = document.getElementById('bookingForm');
  const bookingConfirm = document.getElementById('bookingConfirm');

  // Set minimum date to today
  const dateInput = document.getElementById('eventDate');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
  }

  function validateField(id, errId, condition) {
    const el  = document.getElementById(id);
    const err = document.getElementById(errId);
    const grp = el.closest('.form-group');
    if (!condition(el.value.trim())) {
      grp.classList.add('has-error');
      return false;
    }
    grp.classList.remove('has-error');
    return true;
  }

  if (bookingForm) {
    bookingForm.addEventListener('submit', e => {
      e.preventDefault();

      const ok = [
        validateField('fname',     'fnameErr', v => v.length > 1),
        validateField('phone',     'phoneErr', v => /^[\d\s\+\-]{7,15}$/.test(v)),
        validateField('email',     'emailErr', v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)),
        validateField('eventDate', 'dateErr',  v => v !== ''),
        validateField('package',   'pkgErr',   v => v !== ''),
        validateField('location',  'locErr',   v => v.length > 2),
      ];

      if (ok.every(Boolean)) {
        bookingConfirm.classList.add('show');
        bookingForm.reset();
      }
    });

    // Real-time clear errors on input
    bookingForm.querySelectorAll('input, select, textarea').forEach(el => {
      el.addEventListener('input', () => {
        el.closest('.form-group').classList.remove('has-error');
      });
    });
  }

  if (bookingConfirm) {
    bookingConfirm.addEventListener('click', e => {
      if (e.target === bookingConfirm || e.target.tagName === 'A') {
        bookingConfirm.classList.remove('show');
      }
    });
  }

  /* ─── SMOOTH ACTIVE NAV HIGHLIGHT ─── */
  const sections = document.querySelectorAll('section[id], div[id]');
  const navAs    = document.querySelectorAll('.nav-links a');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navAs.forEach(a => {
          a.style.color = a.getAttribute('href') === `#${id}` ? 'var(--gold)' : '';
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => sectionObserver.observe(s));

})();
