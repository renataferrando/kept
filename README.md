# kept.

Website for kept., villa management in Santa Teresa, Costa Rica. One page in English, Spanish and Hebrew (RTL).

> **Before publishing:** the photos in `src/assets/photos/` are AI-generated placeholders from the design.
> Replace them with real photos of the villas (with the owners' permission), keeping the same file names.

## Stack

- [Astro](https://astro.build) static site, images through `astro:assets` (resized to WebP at build time).
- [Lenis](https://lenis.darkroom.engineering) smooth scroll wired to [GSAP](https://gsap.com) ScrollTrigger.
- Self-hosted fonts from `@fontsource`: Instrument Serif, Inter and JetBrains Mono; Frank Ruhl Libre and Heebo for Hebrew.
- Playwright for end-to-end tests.

## Commands

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # static site in dist/
npm run check     # type check
npm test          # builds, serves on :4330 and runs Playwright at 390, 768 and 1440 px
```

The first `npm test` on a machine needs `npx playwright install chromium`.

Set `SITE_URL` (for example `SITE_URL=https://example.com npm run build`) to output canonical and `hreflang` links. They need absolute URLs, so they're left out until the domain is known.

## Routes

| Path   | Language |
| ------ | -------- |
| `/`    | English  |
| `/es/` | Spanish  |
| `/he/` | Hebrew (RTL) |

## Where things are

- `design/oceano/` — the approved design (`c.html` es, `c-en.html` en, `c-he.html` he). It's the visual source of truth.
- `src/i18n/{en,es,he}.json` — every text on the page. `src/i18n/index.ts` has the helpers and the WhatsApp links.
- `src/components/` — one component per section, assembled in `Home.astro`; `src/pages/` has the three routes.
- `src/styles/global.css` — the design's CSS, ported as is (global, because the title animation injects markup).
- `src/styles/fonts.css` — `@font-face` rules generated from `@fontsource`, limited to the subsets the site uses.
- `src/scripts/site.ts` — tabs, header and carousel; works without motion. `motion.ts` holds Lenis and all GSAP effects; `thread.ts` draws the blue thread.

## Motion and accessibility

- Lenis drives the scroll and feeds ScrollTrigger (`lenis.on('scroll', ScrollTrigger.update)` and the GSAP ticker). In-page links use `lenis.scrollTo`.
- With `prefers-reduced-motion`, Lenis and every scroll effect stay off and the whole page is visible and still.
- Below 901 px the owner app isn't pinned, and below 821 px the "how it works" cards don't stack.

Changes from the design, all for WCAG AA contrast: the struck-through "others" column is `#5F6F72` (was `#8E9C9E`). Inactive owner-app tabs are dimmed per element instead of the whole row at 35%. Card labels in "how it works" are `#B4C5C7`, and the text on the last (aqua) card is `#27535C`.

## Villas section

"Who we work with" (`src/components/Villas.astro`) is built but ships with the `hidden` attribute, as do its "villas" links in `Header.astro` and `Footer.astro`. Remove the three `hidden` attributes once there are real villas and testimonials to show.
