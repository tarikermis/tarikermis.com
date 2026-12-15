import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

const site = 'https://tarikermis.com';

// Language pairs whose paths differ between German and English. The sitemap plugin pairs pages by path, so
// these are declared by hand. scripts/check-site.mjs checks that every pair is reciprocal and matches the
// hreflang links in the page heads.
const pairs = [
  { de: '/ueber-mich/', en: '/en/about/' },
  { de: '/de/impressum/', en: '/legal/' },
];
const alternates = new Map();
for (const { de, en } of pairs) {
  const links = [
    { url: `${site}${de}`, lang: 'de' },
    { url: `${site}${en}`, lang: 'en' },
  ];
  alternates.set(`${site}${de}`, links);
  alternates.set(`${site}${en}`, links);
}

// Pages whose content date is known: the date their facts were last checked (src/data/founder.ts, career.stand).
const lastmod = new Map([
  [`${site}/ueber-mich/`, '2026-12-15'],
  [`${site}/en/about/`, '2026-12-15'],
]);

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  compressHTML: true,
  build: {
    inlineStylesheets: 'always',
  },
  integrations: [
    sitemap({
      filter: (page) => !page.endsWith('/404/'),
      customPages: [`${site}/contact.vcf`],
      i18n: {
        defaultLocale: 'de',
        locales: { de: 'de', en: 'en' },
      },
      serialize(item) {
        const links = alternates.get(item.url);
        if (links) item.links = links;
        const date = lastmod.get(item.url);
        if (date) item.lastmod = date;
        return item;
      },
    }),
  ],
});
