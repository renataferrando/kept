/**
 * Page behaviour that works with or without motion: owner-app tabs, header state and the villas carousel.
 * Scroll motion (Lenis + GSAP) is loaded only when the user hasn't asked for reduced motion.
 */
import { createThread } from './thread';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rtl = document.dir === 'rtl';

/** Owner app: the tab list on the left drives the phone's segmented control and panes. */
export const tabs = {
  current: 0,
  onChange: null as ((pane: HTMLElement) => void) | null,
  show(i: number) {
    if (i === this.current) return;
    this.current = i;
    const groups = [
      document.querySelectorAll('.tabs li'),
      document.querySelectorAll('.seg span'),
      document.querySelectorAll('.pane'),
    ];
    for (const group of groups) group.forEach((n, j) => n.classList.toggle('on', j === i));
    document.querySelectorAll('.tabs button').forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
    const counter = document.querySelector('.cn');
    if (counter) counter.textContent = `${i + 1} / 3`;
    const pane = document.querySelectorAll<HTMLElement>('.pane')[i];
    if (pane) this.onChange?.(pane);
  },
};
document.querySelectorAll('.tabs li').forEach((li, i) => li.addEventListener('click', () => tabs.show(i)));

/** Header: light text over the hero photo, light translucent bar once the hero is behind it. */
const header = document.querySelector('.top');
const hero = document.querySelector('.hero');
const updateHeader = () => header?.classList.toggle('solid', !!hero && hero.getBoundingClientRect().bottom < 80);
addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

/** Villas carousel (the section ships hidden; this still wires it up for when it's shown). */
const track = document.querySelector<HTMLElement>('.track');
if (track) {
  const slides = [...track.children] as HTMLElement[];
  const dots = document.querySelectorAll('.dotb');
  const counter = document.querySelector('.vc');
  const pad = (n: number) => String(n).padStart(2, '0');
  let index = 0;
  const go = (i: number) => {
    index = (i + slides.length) % slides.length;
    slides[index].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest', inline: 'start' });
  };
  const mark = () => {
    const width = track.clientWidth;
    if (!width) return;
    index = Math.round(Math.abs(track.scrollLeft) / width);
    slides.forEach((s, j) => s.classList.toggle('vis', j === index));
    dots.forEach((d, j) => d.classList.toggle('on', j === index));
    if (counter) counter.textContent = `${pad(index + 1)} / ${pad(slides.length)}`;
  };
  track.addEventListener('scroll', () => requestAnimationFrame(mark), { passive: true });
  document.querySelector('.prev')?.addEventListener('click', () => go(index - 1));
  document.querySelector('.next')?.addEventListener('click', () => go(index + 1));
  dots.forEach((d, j) => d.addEventListener('click', () => go(j)));
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') go(index + (rtl ? -1 : 1));
    if (e.key === 'ArrowLeft') go(index + (rtl ? 1 : -1));
  });
  mark();
}

if (reduce) {
  // Everything visible and still: the thread is drawn in full, every node lit.
  const thread = createThread();
  const drawAll = () => thread?.layout() && thread.paint(thread.length);
  drawAll();
  addEventListener('load', drawAll);
  addEventListener('resize', drawAll);
  document.fonts?.ready.then(drawAll);
} else {
  // Load the motion bundle after the first frame is painted, so it doesn't compete with the hero photo and fonts.
  requestAnimationFrame(() => requestAnimationFrame(() => import('./motion').then(({ startMotion }) => startMotion({ tabs, rtl }))));
}
