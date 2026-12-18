// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  // Set to the production URL (e.g. https://example.com) to output canonical and hreflang links.
  site: process.env.SITE_URL,
  // Inline the stylesheet: one less request before the first paint.
  build: { inlineStylesheets: 'always' },
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'es', 'he'],
    routing: { prefixDefaultLocale: false },
  },
});
