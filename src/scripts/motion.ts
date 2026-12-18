/**
 * Scroll motion from the oceano design: Lenis smooth scroll driving GSAP ScrollTrigger.
 * Only loaded without prefers-reduced-motion (see site.ts).
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createThread } from './thread';
import type { tabs as Tabs } from './site';

interface Options {
  tabs: typeof Tabs;
  rtl: boolean;
}

gsap.registerPlugin(ScrollTrigger);

/** Wraps each word of a heading in a mask so it can rise into view. Keeps the node marker and inner spans. */
const splitWords = (el: Element) => {
  el.innerHTML = el.innerHTML.replace(
    /(<span class="node[^>]*><\/span>)|(<\/?span[^>]*>)|([^\s<]+)/g,
    (_m, node, tag, word) => node || tag || `<span class="w"><span>${word}</span></span>`,
  );
  return el.querySelectorAll('.w>span');
};

export function startMotion({ tabs, rtl }: Options) {
  const lenis = new Lenis({ lerp: 0.075 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // In-page links scroll with Lenis; sections carry scroll-margin-top for the fixed header.
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      const hash = a.getAttribute('href') ?? '';
      const target = hash === '#top' ? null : document.querySelector<HTMLElement>(hash);
      if (hash.length < 2 || (hash !== '#top' && !target)) return;
      e.preventDefault();
      history.pushState(null, '', hash);
      lenis.scrollTo(target ?? 0, {
        duration: 1.6,
        onComplete: () => {
          // Move keyboard focus to where the link points, without a second jump.
          const focusTarget = target ?? document.querySelector<HTMLElement>('.logo');
          if (!focusTarget) return;
          if (target && !target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
          focusTarget.focus({ preventScroll: true });
        },
      });
    }),
  );

  tabs.onChange = (pane) => gsap.from(pane.children, { opacity: 0, y: 14, stagger: 0.06, duration: 0.5, ease: 'power2.out' });

  // Hero: the photo opens from a frame and settles, the title rises word by word.
  document.querySelectorAll('.hero .ln').forEach(splitWords);
  gsap.set('.hero .art', { clipPath: 'inset(12% 9% 12% 9%)' });
  gsap.set('.hero-in', { visibility: 'visible' });
  document.documentElement.classList.add('motion-ready');
  gsap.to('.hero .art', { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.8, ease: 'expo.inOut' });
  gsap.fromTo('.hero .art img', { scale: 1.28 }, { scale: 1.06, duration: 2.6, ease: 'expo.out' });
  gsap.from('.hero h1 .w>span', { yPercent: 110, duration: 1.3, ease: 'expo.out', stagger: 0.06, delay: 0.7 });
  gsap.from('.hero .lead,.hero .ctas,.fast,.hero-in>.mono', { opacity: 0, y: 18, duration: 1, stagger: 0.08, delay: 1.1 });
  const heroScroll = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
  gsap.to('.hero .art img', { yPercent: 10, ease: 'none', scrollTrigger: heroScroll });
  gsap.to('.hero-in', { y: -80, opacity: 0.2, ease: 'none', scrollTrigger: heroScroll });

  // Section titles rise word by word.
  document.querySelectorAll('.rise').forEach((h) =>
    gsap.from(splitWords(h), { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.04, scrollTrigger: { trigger: h, start: 'top 85%' } }),
  );

  const mm = gsap.matchMedia();

  // How it works: each card shrinks a little as the next one covers it (cards are sticky in CSS above 820px).
  mm.add('(min-width: 821px)', () => {
    const cards = gsap.utils.toArray<HTMLElement>('.ca');
    cards.forEach((card, i) => {
      if (i < cards.length - 1) {
        gsap.to(card, { scale: 0.94, ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top 160px', scrub: true } });
      }
    });
  });
  gsap.from('.ca h3', { yPercent: 40, opacity: 0, stagger: 0.15, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.steps', start: 'top 75%' } });

  // Photos open from below, with a slight parallax.
  document.querySelectorAll<HTMLElement>('.pic').forEach((figure) => {
    gsap.fromTo(
      figure,
      { clipPath: 'inset(100% 0% 0% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: figure, start: 'top 80%' } },
    );
    gsap.fromTo(
      figure.querySelector('img'),
      { yPercent: -5, scale: 1.12 },
      { yPercent: 5, scale: 1.02, ease: 'none', scrollTrigger: { trigger: figure, start: 'top bottom', end: 'bottom top', scrub: true } },
    );
  });

  gsap.from('.k', { opacity: 0, y: 30, stagger: 0.12, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: '.kit-l', start: 'top 80%' } });
  gsap.from('.ai,.demo,.sc', { opacity: 0, y: 40, stagger: 0.1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.soft-grid', start: 'top 80%' } });
  gsap.from('.fields div', { opacity: 0, x: rtl ? -24 : 24, stagger: 0.15, duration: 0.7, scrollTrigger: { trigger: '.fields', start: 'top 85%' } });
  gsap.from('.inc li', { opacity: 0, y: 20, stagger: 0.05, duration: 0.6, scrollTrigger: { trigger: '.inc ul', start: 'top 85%' } });

  // The difference: the strike-through draws itself as each row scrolls in.
  document.querySelectorAll('.tr').forEach((row) => {
    const strike = row.querySelector('s');
    if (strike) gsap.to(strike, { backgroundSize: '100% 1.5px', ease: 'none', scrollTrigger: { trigger: row, start: 'top 88%', end: 'top 60%', scrub: true } });
  });

  gsap.from('.giant span', { yPercent: 100, stagger: 0.06, ease: 'none', scrollTrigger: { trigger: '.giant', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  // Owner app: pinned for 900px of scroll; each tab fills its bar, then the next one starts.
  mm.add('(min-width: 901px)', () => {
    const bars = document.querySelectorAll<HTMLElement>('.tabs .bar i');
    const pin = ScrollTrigger.create({
      trigger: '.app-pin',
      start: 'top top',
      end: '+=900',
      pin: true,
      onUpdate: (self) => {
        const progress = self.progress * 3;
        const i = Math.min(2, Math.floor(progress));
        tabs.show(i);
        bars.forEach((bar, j) => {
          bar.style.width = `${j < i ? 100 : j === i ? Math.min(1, progress - i) * 100 : 0}%`;
        });
      },
    });
    return () => {
      pin.kill();
      bars.forEach((bar) => (bar.style.width = ''));
    };
  });

  // Thread: the dot stays at 55% of the screen and the line is drawn up to it.
  const thread = createThread();
  if (thread) {
    const dot = { len: 0 };
    lenis.on('scroll', () =>
      gsap.to(dot, { len: thread.target(), duration: 0.5, ease: 'power2.out', overwrite: true, onUpdate: () => thread.paint(dot.len) }),
    );
    ScrollTrigger.addEventListener('refresh', () => {
      if (!thread.layout()) return;
      dot.len = thread.target();
      thread.paint(dot.len);
    });
    if (thread.layout()) thread.paint(0);
  }

  if (document.readyState === 'complete') ScrollTrigger.refresh();
  else addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
