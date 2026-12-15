import { founder } from './founder';
import { profile, type Locale } from './practice';

const origin = 'https://tarikermis.com';

/**
 * Structured data of the founder pages: one ProfilePage and the same Person node (`#person`) that the home page
 * defines. Name, image, employer and sameAs match the home page, so a crawler sees one person. Only facts that are on
 * the visible page are repeated here; the skills are the focus areas of the vita, the award is the one in the page text.
 */
export function founderSchema(locale: Locale) {
  const f = founder[locale];
  const url = new URL(f.path, origin).href;
  const person = `${origin}/#person`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': `${url}#profile`,
        url,
        name: f.seo.schemaName,
        description: f.seo.description,
        inLanguage: locale,
        dateModified: f.career.stand.iso,
        mainEntity: { '@id': person },
      },
      {
        '@type': 'Person',
        '@id': person,
        name: profile.name,
        url: `${origin}/`,
        mainEntityOfPage: { '@id': `${url}#profile` },
        image: `${origin}/assets/tarik-2026-09.webp`,
        jobTitle: locale === 'de' ? 'Softwareentwickler, Gründer von n3tz' : 'Software engineer, founder of n3tz',
        worksFor: { '@type': 'Organization', name: 'n3tz GmbH', url: profile.n3tz },
        address: { '@type': 'PostalAddress', addressLocality: 'Völklingen', addressRegion: 'Saarland', addressCountry: 'DE' },
        knowsLanguage: ['de', 'en', 'tr'],
        knowsAbout: ['Generative AI', 'LLM engineering', 'Retrieval-augmented generation', 'Multi-agent systems', 'Real-time voice agents', 'Data engineering'],
        award: 'Startup Launchpad 2026: Best Startup Pitches, third place, and audience award (team n3tz, with Griffi)',
        sameAs: [profile.linkedin, profile.github, profile.n3tz],
      },
    ],
  };
}
