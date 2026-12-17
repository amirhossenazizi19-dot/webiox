/* Generic RTL-aware carousel: autoplay, dots, arrows, swipe */
import { $, $$, toFa, reduceMotion } from './utils.js';

export const carousels = [];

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
    this.prevBtn?.addEventListener('click', () => this.goTo(this.index - 1, true));
    this.nextBtn?.addEventListener('click', () => this.goTo(this.index + 1, true));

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
      this.track.style.transform = `translateX(${this.baseOffset() + delta}px)`;
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      this.track.style.transitionDuration = '';
      const step = this.step();
      if (Math.abs(delta) > step * 0.18) {
        /* RTL: slide i+1 lies to the LEFT -> dragging right (delta>0) advances */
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

    this.root.addEventListener('mouseenter', () => this.pause());
    this.root.addEventListener('mouseleave', () => this.play());

    this.root.setAttribute('tabindex', '-1');
    this.root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft')  this.goTo(this.index + 1, true);
      if (e.key === 'ArrowRight') this.goTo(this.index - 1, true);
    });
  }

  step() {
    if (this.slides.length < 2) return 0;
    return Math.abs(this.slides[1].offsetLeft - this.slides[0].offsetLeft);
  }

  baseOffset() {
    return (this.isRtl ? 1 : -1) * this.index * this.step();
  }

  clamp() { this.index = Math.max(0, Math.min(this.index, this.maxIndex)); }

  goTo(i, user = false) {
    this.index = i;
    if (this.index > this.maxIndex) this.index = 0;
    if (this.index < 0) this.index = this.maxIndex;
    this.update();
    if (user) { this.pause(); this.play(); }
  }

  update() {
    this.clamp();
    this.track.style.transform = `translateX(${this.baseOffset()}px)`;
    this.dots?.forEach((d, i) => {
      d.classList.toggle('is-active', i === this.index);
      d.setAttribute('aria-current', i === this.index ? 'true' : 'false');
    });
  }

  play() {
    if (reduceMotion || document.hidden) return;
    this.pause();
    this.timer = setInterval(() => this.goTo(this.index + 1), this.autoplayDelay);
  }
  pause() { if (this.timer) { clearInterval(this.timer); this.timer = null; } }

  observeResize() {
    let raf = null;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => { this.buildDots(); this.update(); });
    });
    ro.observe(this.root);
  }
}

export function initCarousels() {
  const products = $('#productsCarousel');
  if (products) carousels.push(new Carousel(products, { prevBtn: '#prodPrev', nextBtn: '#prodNext', autoplay: 4600 }));

  const quotes = $('#quotesCarousel');
  if (quotes) carousels.push(new Carousel(quotes, { autoplay: 6200 }));

  /* save battery: pause all autoplay when the tab is hidden */
  document.addEventListener('visibilitychange', () => {
    carousels.forEach((c) => (document.hidden ? c.pause() : c.play()));
  });
}
