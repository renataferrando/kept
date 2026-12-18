/**
 * The blue thread: a rail along the inline-start gutter of <main> that passes through every
 * heading's [data-node] marker. `paint(len)` draws the line up to `len` and lights the nodes it has reached.
 */
export function createThread() {
  const main = document.querySelector('main');
  const svg = document.querySelector<SVGSVGElement>('.thread');
  const trail = svg?.querySelector<SVGPathElement>('.trail');
  const ink = svg?.querySelector<SVGPathElement>('.ink');
  const head = svg?.querySelector<SVGCircleElement>('.head');
  if (!main || !svg || !trail || !ink || !head) return null;

  const rtl = document.dir === 'rtl';
  let nodes: HTMLElement[] = [];
  let marks: number[] = [];
  let length = 1;
  let ready = false;

  /** Length along the path at which it reaches page height `y` (relative to <main>). */
  const lengthAtY = (y: number) => {
    let lo = 0;
    let hi = length;
    for (let k = 0; k < 22; k++) {
      const mid = (lo + hi) / 2;
      if (ink.getPointAtLength(mid).y < y) lo = mid;
      else hi = mid;
    }
    return hi;
  };

  const layout = () => {
    // Nodes inside hidden sections (offsetParent null) are skipped. The thread is hidden on small screens.
    nodes = [...document.querySelectorAll<HTMLElement>('[data-node]')].filter((n) => n.offsetParent);
    ready = nodes.length > 0 && getComputedStyle(svg).display !== 'none';
    if (!ready) return false;
    const box = main.getBoundingClientRect();
    svg.setAttribute('width', String(box.width));
    svg.setAttribute('height', String(main.scrollHeight));
    const points = nodes.map((n) => {
      const r = n.getBoundingClientRect();
      return [r.left - box.left + r.width / 2, r.top - box.top + r.height / 2] as const;
    });
    const xs = points.map((p) => p[0]);
    const x = rtl ? Math.max(...xs) : Math.min(...xs);
    let d = `M${x} 0`;
    for (const [px, py] of points) {
      d += Math.abs(px - x) > 1 ? ` L${x} ${py - 40} C${x} ${py - 10} ${px} ${py - 10} ${px} ${py}` : ` L${x} ${py}`;
    }
    trail.setAttribute('d', d);
    ink.setAttribute('d', d);
    length = ink.getTotalLength();
    marks = points.map((p) => lengthAtY(p[1] - 1));
    ink.style.strokeDasharray = String(length);
    return true;
  };

  const paint = (len: number) => {
    if (!ready) return;
    const l = Math.max(0, Math.min(length, len));
    const pt = ink.getPointAtLength(l);
    ink.style.strokeDashoffset = String(length - l);
    head.setAttribute('cx', String(pt.x));
    head.setAttribute('cy', String(pt.y));
    nodes.forEach((n, i) => n.classList.toggle('lit', l >= marks[i] - 2));
  };

  /** Where the dot should be: at 55% of the viewport height. */
  const target = () => (ready ? lengthAtY(innerHeight * 0.55 - main.getBoundingClientRect().top) : 0);

  return { layout, paint, target, get length() { return length; } };
}

export type Thread = NonNullable<ReturnType<typeof createThread>>;
