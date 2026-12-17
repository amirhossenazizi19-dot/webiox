/* ============================================================
   EBDAM OPTIC — main.js
   Nav · reveals · counters · carousels · lightbox · form · FX
   ============================================================ */
'use strict';

const $  = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FA_DIGITS = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];
const toFa = (n) => String(n).replace(/\d/g, (d) => FA_DIGITS[+d]);
const normalizeDigits = (s) => s
  .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
  .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

/* ------------------------------------------------------------
   Toast
------------------------------------------------------------ */
function toast(message, isError = false) {
  const stack = $('#toastStack');
  const el = document.createElement('div');
  el.className = 'toast' + (isError ? ' is-error' : '');
  el.innerHTML = `<svg class="icon"><use href="#${isError ? 'i-close' : 'i-check'}"/></svg><span></span>`;
  el.lastElementChild.textContent = message;
  stack.appendChild(el);
  setTimeout(() => {
    el.style.transition = 'opacity .35s, transform .35s';
    el.style.opacity = '0';
    el.style.transform = 'translateY(10px)';
    setTimeout(() => el.remove(), 380);
  }, 3200);
}

/* ------------------------------------------------------------
   Header: scrolled state
------------------------------------------------------------ */
const header = $('#siteHeader');
const onHeaderScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 30);
onHeaderScroll();
window.addEventListener('scroll', onHeaderScroll, { passive: true });

/* ------------------------------------------------------------
   Day / night theme (init script in <head> sets data-theme)
------------------------------------------------------------ */
const themeBtns = $$('[data-theme-toggle]');
function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  try { localStorage.setItem('ebdam-theme', t); } catch (e) {}
  themeBtns.forEach((b) => {
    const label = t === 'dark' ? 'حالت روز' : 'حالت شب';
    b.setAttribute('aria-label', label);
    b.title = label;
  });
}
const storedTheme = (() => { try { return localStorage.getItem('ebdam-theme'); } catch (e) { return null; } })();
applyTheme(storedTheme || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
themeBtns.forEach((b) => b.addEventListener('click', () => {
  const de = document.documentElement;
  const next = de.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  if (!reduceMotion) {
    de.classList.add('theme-anim');
    setTimeout(() => de.classList.remove('theme-anim'), 420);
  }
  applyTheme(next);
}));

/* ------------------------------------------------------------
   Mobile drawer
------------------------------------------------------------ */
const drawer = $('#mobileDrawer');
const backdrop = $('#drawerBackdrop');
const burger = $('#navBurger');

function setDrawer(open) {
  drawer.classList.toggle('is-open', open);
  backdrop.hidden = !open;
  requestAnimationFrame(() => backdrop.classList.toggle('is-open', open));
  drawer.setAttribute('aria-hidden', String(!open));
  burger.setAttribute('aria-expanded', String(open));
  document.body.style.overflow = open ? 'hidden' : '';
}
burger.addEventListener('click', () => setDrawer(true));
$('#drawerClose').addEventListener('click', () => setDrawer(false));
backdrop.addEventListener('click', () => setDrawer(false));
$$('.drawer__links a').forEach((a) => a.addEventListener('click', () => setDrawer(false)));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && drawer.classList.contains('is-open')) setDrawer(false);
});

/* ------------------------------------------------------------
   Active nav link (IntersectionObserver)
------------------------------------------------------------ */
/* mark current page in drawer */
const drawerCurrent = $('#mobileDrawer .drawer__links a[href$="' + (location.pathname.split('/').pop() || 'index.html') + '"]');
if (drawerCurrent) drawerCurrent.setAttribute('aria-current', 'page');

const navLinks = $$('.nav-link');
const sectionForLink = new Map(
  navLinks.map((a) => [a.getAttribute('href').slice(1), a])
);
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const link = sectionForLink.get(entry.target.id);
      if (!link) return;
      navLinks.forEach((a) => a.classList.remove('is-active'));
      link.classList.add('is-active');
    });
  },
  { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
);
Object.keys(sectionForLink).forEach((id) => {
  const sec = document.getElementById(id);
  if (sec) sectionObserver.observe(sec);
});

/* ------------------------------------------------------------
   Scroll reveal
------------------------------------------------------------ */
const revealEls = $$('[data-reveal]');
if (reduceMotion) {
  revealEls.forEach((el) => el.classList.add('is-visible'));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = +(el.dataset.delay || 0);
        el.style.transitionDelay = `${delay}ms`;
        el.classList.add('is-visible');
        obs.unobserve(el);
      });
    },
    { threshold: 0.16, rootMargin: '0px 0px -40px 0px' }
  );
  revealEls.forEach((el) => revealObserver.observe(el));
}

/* ------------------------------------------------------------
   Animated counters (Persian digits)
------------------------------------------------------------ */
function animateCount(el) {
  const target = +el.dataset.count || 0;
  const suffix = el.dataset.suffix || '';
  const duration = 1400;
  const start = performance.now();
  const tick = (now) => {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.innerHTML = `${toFa(Math.round(target * eased))}<span class="suffix">${suffix}</span>`;
    if (p < 1) requestAnimationFrame(tick);
  };
  if (reduceMotion) {
    el.innerHTML = `${toFa(target)}<span class="suffix">${suffix}</span>`;
    return;
  }
  requestAnimationFrame(tick);
}
const countObserver = new IntersectionObserver(
  (entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCount(entry.target);
      obs.unobserve(entry.target);
    });
  },
  { threshold: 0.6 }
);
$$('[data-count]').forEach((el) => countObserver.observe(el));

/* ------------------------------------------------------------
   Generic carousel (RTL-aware: autoplay, dots, arrows, swipe)
------------------------------------------------------------ */
class Carousel {
  constructor(root, options = {}) {
    this.root = root;
    this.viewport = $('[data-carousel-viewport]', root);
    this.track = $('[data-carousel-track]', root);
    this.slides = $$(':scope > .slide', this.track);
    this.dotsWrap = $('[data-carousel-dots]', root);
    this.prevBtn = options.prevBtn ? $(options.prevBtn) : null;
    this.nextBtn = options.nextBtn ? $(options.nextBtn) : null;
    this.autoplayDelay = options.autoplay || 4600;
    this.index = 0;
    this.timer = null;
    this.isRtl = getComputedStyle(document.documentElement).direction === 'rtl';

    this.buildDots();
    this.bind();
    this.update();
    this.observeResize();
    this.play();
  }

  get perView() {
    if (window.innerWidth <= 640) return 1;
    if (window.innerWidth <= 1024) return 2;
    return +(this.root.dataset.perViewDesktop || 2);
  }

  get maxIndex() { return Math.max(0, this.slides.length - this.perView); }

  buildDots() {
    if (!this.dotsWrap) return;
    this.dotsWrap.innerHTML = '';
    this.dots = this.slides.map((_, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', `اسلاید ${toFa(i + 1)}`);
      b.addEventListener('click', () => this.goTo(i, true));
      this.dotsWrap.appendChild(b);
      return b;
    });
  }

  bind() {
    if (this.prevBtn) this.prevBtn.addEventListener('click', () => this.goTo(this.index - 1, true));
    if (this.nextBtn) this.nextBtn.addEventListener('click', () => this.goTo(this.index + 1, true));

    /* swipe */
    let startX = 0, delta = 0, dragging = false;
    this.viewport.addEventListener('pointerdown', (e) => {
      dragging = true; startX = e.clientX; delta = 0;
      this.pause();
      this.track.style.transitionDuration = '0ms';
    });
    this.viewport.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      delta = e.clientX - startX;
      /* the track follows the finger physically, regardless of direction */
      this.track.style.transform = `translateX(${this.baseOffset() + delta}px)`;
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      this.track.style.transitionDuration = '';
      const step = this.step();
      if (Math.abs(delta) > step * 0.18) {
        /* RTL: slide i+1 lies to the LEFT → dragging right (delta>0) advances */
        this.index += delta * (this.isRtl ? -1 : 1) < 0 ? 1 : -1;
        this.clamp();
      }
      if (Math.abs(delta) > 8) {
        this.root._suppressClickUntil = Date.now() + 400;
      }
      this.update();
      this.play();
    };
    this.viewport.addEventListener('pointerup', endDrag);
    this.viewport.addEventListener('pointercancel', endDrag);
    this.viewport.addEventListener('pointerleave', endDrag);

    /* pause on hover */
    this.root.addEventListener('mouseenter', () => this.pause());
    this.root.addEventListener('mouseleave', () => this.play());

    /* keyboard */
    this.root.setAttribute('tabindex', '-1');
    this.root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft')  this.goTo(this.index + 1, true);
      if (e.key === 'ArrowRight') this.goTo(this.index - 1, true);
    });
  }

  step() {
    if (this.slides.length < 2) return 0;
    /* RTL: slide 1 has a smaller offsetLeft than slide 0 — take the magnitude */
    return Math.abs(this.slides[1].offsetLeft - this.slides[0].offsetLeft);
  }

  /* offset (px) that puts slide i at the leading edge */
  baseOffset() {
    const step = this.step();
    return (this.isRtl ? 1 : -1) * this.index * step;
  }

  clamp() { this.index = Math.max(0, Math.min(this.index, this.maxIndex)); }

  goTo(i, user = false) {
    this.index = i;
    if (this.index > this.maxIndex) this.index = 0;      // loop forward
    if (this.index < 0) this.index = this.maxIndex;      // loop backward
    this.update();
    if (user) { this.pause(); this.play(); }
  }

  update() {
    this.clamp();
    this.track.style.transform = `translateX(${this.baseOffset()}px)`;
    if (this.dots) {
      this.dots.forEach((d, i) => {
        d.classList.toggle('is-active', i === this.index);
        d.setAttribute('aria-current', i === this.index ? 'true' : 'false');
      });
    }
  }

  play() {
    if (reduceMotion) return;
    this.pause();
    this.timer = setInterval(() => this.goTo(this.index + 1), this.autoplayDelay);
  }
  pause() { if (this.timer) { clearInterval(this.timer); this.timer = null; } }

  observeResize() {
    let raf = null;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        this.buildDots();
        this.update();
      });
    });
    ro.observe(this.root);
  }
}

/* products carousel (3 / 2 / 1 per view) — only on pages that have it */
if ($('#productsCarousel')) {
  new Carousel($('#productsCarousel'), {
    prevBtn: '#prodPrev',
    nextBtn: '#prodNext',
    autoplay: 4600,
  });
}

/* testimonials carousel (1 per view) */
if ($('#quotesCarousel')) {
  new Carousel($('#quotesCarousel'), { autoplay: 6200 });
}

/* ------------------------------------------------------------
   Lightbox (products carousel + frames collection) — if present
------------------------------------------------------------ */
if ($('#lightbox')) {
  const lightbox = $('#lightbox');
  const lbImage = $('#lbImage');
  const lbCaption = $('#lbCaption');
  const lbSources = $$('[data-caption]'); // li.slide (products) + figure.frame-card
  let lbIndex = 0;

  function openLightbox(i) {
    lbIndex = (i + lbSources.length) % lbSources.length;
    const src = lbSources[lbIndex];
    const img = $('img', src);
    lbImage.src = img.currentSrc || img.src;
    lbImage.alt = img.alt;
    lbCaption.textContent = src.dataset.caption || img.alt;
    lightbox.hidden = false;
    requestAnimationFrame(() => lightbox.classList.add('is-open'));
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lightbox.classList.remove('is-open');
    setTimeout(() => { lightbox.hidden = true; }, 300);
    document.body.style.overflow = '';
  }
  lbSources.forEach((src, i) => src.addEventListener('click', (e) => {
    if (e.target.closest('a')) return; // don't hijack real links
    const root = src.closest('[data-carousel]');
    if (root && root._suppressClickUntil > Date.now()) return; // ignore click after swipe
    openLightbox(i);
  }));
  $('#lbClose').addEventListener('click', closeLightbox);
  $('#lbPrev').addEventListener('click', () => openLightbox(lbIndex - 1));
  $('#lbNext').addEventListener('click', () => openLightbox(lbIndex + 1));
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') openLightbox(lbIndex + 1);
    if (e.key === 'ArrowRight') openLightbox(lbIndex - 1);
  });
}

/* ------------------------------------------------------------
   Frames collection filter
------------------------------------------------------------ */
const filterChips = $$('.filter-chip');
const frameCards = $$('#framesGrid .frame-card');
filterChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    filterChips.forEach((c) => c.classList.remove('is-active'));
    chip.classList.add('is-active');
    const f = chip.dataset.filter;
    frameCards.forEach((card) => {
      const cats = card.dataset.cat.split(' ');
      const show = f === 'all' || cats.includes(f);
      card.classList.toggle('is-hidden', !show);
      if (show) { /* subtle re-entry */
        card.style.animation = 'none';
        void card.offsetWidth;
        card.style.animation = 'fadeInUp .45s var(--ease)';
      }
    });
  });
});

/* ------------------------------------------------------------
   FAQ accordion (one open at a time)
------------------------------------------------------------ */
const faqItems = $$('.faq__item');
faqItems.forEach((item) => {
  const q = $('.faq__q', item);
  q.addEventListener('click', () => {
    const willOpen = !item.classList.contains('is-open');
    faqItems.forEach((it) => {
      it.classList.remove('is-open');
      $('.faq__q', it).setAttribute('aria-expanded', 'false');
    });
    if (willOpen) {
      item.classList.add('is-open');
      q.setAttribute('aria-expanded', 'true');
    }
  });
});

/* ------------------------------------------------------------
   Contact form validation
------------------------------------------------------------ */
const form = $('#contactForm');
if (form) {
const successBox = $('#formSuccess');
const submitBtn = $('#formSubmit');

const validators = {
  fName: (v) => {
    if (!v.trim()) return 'لطفاً نام و نام خانوادگی را وارد کنید.';
    if (v.trim().length < 3) return 'نام واردشده کوتاه به نظر می‌رسد.';
    return '';
  },
  fPhone: (v) => {
    const digits = normalizeDigits(v).replace(/[\s-]/g, '');
    if (!digits) return 'لطفاً شماره تماس را وارد کنید.';
    if (!/^0\d{9,10}$/.test(digits)) return 'شماره تماس معتبر نیست (مثال: ۰۹۱۲۱۲۳۴۵۶۷).';
    return '';
  },
  fMessage: (v) => {
    if (!v.trim()) return 'لطفاً متن پیام را بنویسید.';
    if (v.trim().length < 10) return 'پیام خیلی کوتاه است؛ کمی بیشتر توضیح دهید.';
    return '';
  },
};

function setFieldError(input, msg) {
  const field = input.closest('.field');
  const errorEl = $(`[data-error-for="${input.id}"]`);
  field.classList.toggle('has-error', !!msg);
  if (errorEl) errorEl.textContent = msg;
}

Object.keys(validators).forEach((id) => {
  const input = document.getElementById(id);
  input.addEventListener('blur', () => setFieldError(input, validators[id](input.value)));
  input.addEventListener('input', () => {
    if (input.closest('.field').classList.contains('has-error')) {
      setFieldError(input, validators[id](input.value));
    }
  });
});

form.addEventListener('submit', (e) => {
  e.preventDefault();

  /* honeypot — bots fill the hidden field, humans never see it */
  const honeypot = $('#fCompany');
  if (honeypot && honeypot.value.trim() !== '') {
    form.hidden = true;
    successBox.hidden = false;
    return;
  }

  let firstInvalid = null;
  Object.keys(validators).forEach((id) => {
    const input = document.getElementById(id);
    const msg = validators[id](input.value);
    setFieldError(input, msg);
    if (msg && !firstInvalid) firstInvalid = input;
  });
  if (firstInvalid) {
    firstInvalid.focus();
    toast('لطفاً خطاهای فرم را برطرف کنید.', true);
    return;
  }

  submitBtn.classList.add('is-loading');
  submitBtn.querySelector('span').textContent = 'در حال ارسال…';

  /* static site: build the message, then hand it over to the chosen messenger */
  const data = new FormData(form);
  const channel = data.get('channel') === 'ble' ? 'ble' : 'whatsapp';
  const text =
    `درخواست تماس از سایت:%0A` +
    `نام: ${encodeURIComponent(data.get('name'))}%0A` +
    `شماره: ${encodeURIComponent(normalizeDigits(data.get('phone')))}%0A` +
    `موضوع: ${encodeURIComponent(data.get('topic'))}%0A` +
    `پیام: ${encodeURIComponent(data.get('message'))}`;

  const waLink = $('#waFollowUp');
  const bleLink = $('#bleFollowUp');
  if (waLink) waLink.href = `https://wa.me/989179522664?text=${text}`;
  if (bleLink) bleLink.href = `https://ble.ir/+989179522664?text=${text}`;
  [waLink, bleLink].forEach((el) => {
    if (!el) return;
    el.classList.toggle('is-selected', el === (channel === 'ble' ? bleLink : waLink));
  });

  setTimeout(() => {
    submitBtn.classList.remove('is-loading');
    submitBtn.querySelector('span').textContent = 'ارسال درخواست تماس';
    form.hidden = true;
    successBox.hidden = false;
    toast('پیام شما برای ارسال آماده شد.');
    successBox.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  }, 1100);
});

$('#formReset').addEventListener('click', () => {
  form.reset();
  form.hidden = false;
  successBox.hidden = true;
  $$('.field.has-error', form).forEach((f) => f.classList.remove('has-error'));
});
}

/* ------------------------------------------------------------
   Expandable contact FAB (Instagram / WhatsApp / Telegram)
------------------------------------------------------------ */
const fabGroup = $('#fabGroup');
if (fabGroup) {
  const fabToggle = $('#fabToggle');
  const setFab = (open) => {
    fabGroup.classList.toggle('is-open', open);
    fabToggle.setAttribute('aria-expanded', String(open));
  };
  fabToggle.addEventListener('click', () => setFab(!fabGroup.classList.contains('is-open')));
  document.addEventListener('click', (e) => {
    if (!fabGroup.contains(e.target)) setFab(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && fabGroup.classList.contains('is-open')) setFab(false);
  });
  $$('.fab--mini', fabGroup).forEach((a) => a.addEventListener('click', () => setFab(false)));
}

/* ------------------------------------------------------------
   To-top button
------------------------------------------------------------ */
const toTop = $('#toTop');
const onTopScroll = () => toTop.classList.toggle('is-visible', window.scrollY > 650);
onTopScroll();
window.addEventListener('scroll', onTopScroll, { passive: true });
toTop.addEventListener('click', () =>
  window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
);

/* ------------------------------------------------------------
   Subtle parallax on hero orbs (mousemove + scroll)
------------------------------------------------------------ */
if (!reduceMotion && matchMedia('(pointer: fine)').matches) {
  const pxEls = $$('[data-parallax]');
  let raf = null;
  window.addEventListener('mousemove', (e) => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      const cx = e.clientX / window.innerWidth - 0.5;
      const cy = e.clientY / window.innerHeight - 0.5;
      pxEls.forEach((el) => {
        const depth = +el.dataset.parallax || 0;
        el.style.translate = `${cx * depth}px ${cy * depth}px`;
      });
      raf = null;
    });
  });
}

/* footer year */
$('#copyYear').textContent = toFa(new Date().getFullYear());
