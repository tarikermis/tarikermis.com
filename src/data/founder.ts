import type { Locale } from './practice';

/**
 * Copy for the founder page (/ueber-mich/ and /en/about/).
 *
 * Every statement comes from a source that was read on 2026-12-15:
 * - Career, education, languages, focus: Atlas steering/tarik-vita.md (Stand 08.12.2026).
 * - Griffi sentence and the DAX platform: the case cards already live on the home page.
 * - Award: Triathlon press release of 2026-09-23 (the organiser), linked below.
 * - Founding team and web design pages: live n3tz.ai pages, checked 2026-12-15.
 * The DAX group and its projects are never named (vita, "Regeln für die Außendarstellung").
 * No figure, quote or client name is used that is not on the home page or in one of those sources.
 */

export type FounderLink = { label: string; href: string; own?: boolean; lang?: string };

export type FounderCopy = {
  lang: Locale;
  path: string;
  alternatePath: string;
  alternateLabel: string;
  alternateName: string;
  seo: { title: string; description: string; schemaName: string };
  hero: { title: string; lead: string; place: string; portraitAlt: string };
  profile: Array<{ label: string; value: string }>;
  now: {
    title: string;
    items: Array<{ title: string; text: string; links: FounderLink[] }>;
  };
  career: {
    title: string;
    entries: Array<{ period: string; role: string; org: string; text: string }>;
    education: string;
    stand: { iso: string; label: string };
  };
  award: {
    title: string;
    paragraphs: string[];
    source: FounderLink;
  };
  sources: {
    title: string;
    intro: string;
    items: Array<{ link: FounderLink; text: string }>;
  };
};

const pressRelease = 'https://www.uds-triathlon.de/news/vom-ki-assistenten-bis-zur-medizintechnik-acht-startups-zeigen-woran-gruender-von-morgen-arbeiten/';
const repository = 'https://github.com/tarikermis/tarikermis.com';

export const founder: Record<Locale, FounderCopy> = {
  de: {
    lang: 'de',
    path: '/ueber-mich/',
    alternatePath: '/en/about/',
    alternateLabel: 'EN',
    alternateName: 'English',
    seo: {
      title: 'Über mich: Tarik Ermis, Softwareentwickler und Gründer von n3tz',
      description: 'Wer hinter tarikermis.com steht: Softwareentwickler seit 2016 aus Völklingen, Gründer der n3tz GmbH und Entwickler von Griffi. Mit Werdegang und Quellen.',
      schemaName: 'Über Tarik Ermis',
    },
    hero: {
      title: 'Ich bin Tarik Ermis, Softwareentwickler aus Völklingen und Gründer von n3tz.',
      lead: 'Seit 2016 entwickle ich Software. Angefangen habe ich als Fachinformatiker, später habe ich Entwicklerteams geleitet und für einen DAX-Konzern eine KI-Plattform bis in den Betrieb gebracht. Seit 2026 baue ich mit n3tz mein eigenes Produkt: Griffi, die digitale Bürokraft fürs Handwerk.',
      place: 'Völklingen, Saarland · vor Ort oder remote',
      portraitAlt: 'Tarik Ermis im bordeauxroten T-Shirt im Grünen, Arme verschränkt',
    },
    profile: [
      { label: 'Ort', value: 'Völklingen, Saarland. Vor Ort im Saarland und in der Umgebung, sonst remote.' },
      { label: 'Beruf', value: 'Softwareentwickler, Fachinformatiker für Anwendungsentwicklung' },
      { label: 'Firma', value: 'Gründer der n3tz GmbH, Saarbrücken' },
      { label: 'Schwerpunkt', value: 'KI-Assistenten für Telefon, Postfach und Firmenwissen' },
      { label: 'Sprachen', value: 'Deutsch, Englisch, Türkisch' },
    ],
    now: {
      title: 'Woran ich arbeite.',
      items: [
        {
          title: 'Griffi und n3tz',
          text: 'Mit meiner Firma n3tz entwickle ich Griffi. Griffi nimmt Anrufe und Anfragen an und bereitet Angebote, Aufmaß und Rechnungen vor. Raus geht nur, was der Betrieb freigibt.',
          links: [
            { label: 'Griffi ansehen', href: 'https://griffi.ai/', own: true },
            { label: 'So nimmt Griffi Anrufe an', href: 'https://griffi.ai/ki-telefonassistent-handwerk/', own: true },
            { label: 'Das Gründerteam von n3tz', href: 'https://n3tz.ai/ueber-uns/', own: true },
          ],
        },
        {
          title: 'Projekte für einzelne Betriebe',
          text: 'Für einzelne Betriebe baue ich, was ihnen Büroarbeit abnimmt: Anrufe, Mails, Angebote, Belege und die Verbindung zwischen ihren Programmen. Dazu kommen Websites. Die Beispiele stehen auf der Startseite unter Referenzen, die Websites zeigt n3tz auf der Seite Webdesign.',
          links: [
            { label: 'Referenzen auf der Startseite', href: '/#referenzen' },
            { label: 'Webdesign bei n3tz', href: 'https://n3tz.ai/webdesign/', own: true },
          ],
        },
        {
          title: 'Eine Plattform für einen Konzern',
          text: 'Für einen globalen Industriekonzern (DAX) habe ich als freiberuflicher Entwickler eine KI-Plattform für über 26.000 Governance-Dokumente bis in den Betrieb gebracht. Sie ist seit März 2026 produktiv. Idee, Konzept und Prototyp stammen von mir. Den Konzern nenne ich nicht.',
          links: [],
        },
      ],
    },
    career: {
      title: 'Mein Werdegang.',
      entries: [
        { period: '2026 bis heute', role: 'Gründer', org: 'n3tz GmbH, Saarbrücken', text: 'Entwicklung von Griffi, von der Telefonanlage bis zur Abrechnung.' },
        { period: 'Ab 2024', role: 'Freiberuflicher Senior Fullstack- und KI-Entwickler', org: 'Globaler Industriekonzern (DAX)', text: 'Eine KI-Plattform für Governance-Dokumente. 2025 kam der Prototyp eines KI-Vertriebsberaters für die weltweite Website des Konzerns dazu, den ich bis zum MVP gebracht habe.' },
        { period: '2023 bis 2024', role: 'Lead Developer, angestellt', org: 'elunic AG, München', text: 'Individuelle Industrie-Software für mehr als sieben Kunden, mit Teams bis zu zehn Personen.' },
        { period: '2021 bis 2023', role: 'Lead Software Engineer, freiberuflich', org: 'LendeXe, DeFi-Lending-Protokoll', text: 'Smart Contracts und eine Fullstack-App bis zum Launch.' },
        { period: '2021 bis 2022', role: 'Software Engineer', org: 'Integr8 media GmbH', text: 'React-Native-Apps und KI-Chatbots. Hier hat meine Arbeit mit KI begonnen.' },
        { period: '2018 bis 2021', role: 'Full Stack Web Developer', org: 'N4 Group Germany', text: 'Webanwendungen mit React und Node.js.' },
        { period: '2016 bis 2018', role: 'Webentwickler in Ausbildung', org: 'SUMITS Deutschland GmbH', text: 'WordPress-Websites und Plugins.' },
      ],
      education: 'Ausbildung zum Fachinformatiker für Anwendungsentwicklung am TGBBZ 1 Saarbrücken (2016 bis 2019). Davor die Fachhochschulreife mit Schwerpunkt Technische Informatik am BBZ Völklingen (2014 bis 2016).',
      stand: { iso: '2026-12-15', label: 'Stand der Angaben: 15. Dezember 2026' },
    },
    award: {
      title: 'Auszeichnung beim Startup Launchpad 2026.',
      paragraphs: [
        'Beim Demo Day des Startup Launchpad 2026 am 22. September 2026 hat das Team von n3tz mit Griffi den dritten Platz bei den Best Startup Pitches belegt und den Publikumspreis gewonnen.',
        'Das Programm kommt von Triathlon an der Universität des Saarlandes. Der Veranstalter hat die Ergebnisse am 23. September 2026 veröffentlicht.',
      ],
      source: { label: 'Pressemitteilung von Triathlon, 23.09.2026', href: pressRelease, lang: 'de' },
    },
    sources: {
      title: 'Nachlesen und nachprüfen.',
      intro: 'Was auf dieser Seite steht, findest du an diesen Stellen bestätigt oder ausführlicher.',
      items: [
        { link: { label: 'Pressemitteilung von Triathlon', href: pressRelease, lang: 'de' }, text: 'Der Demo Day und die Preise, vom Veranstalter veröffentlicht.' },
        { link: { label: 'n3tz.ai: Über uns', href: 'https://n3tz.ai/ueber-uns/', own: true }, text: 'Das Gründerteam der n3tz GmbH.' },
        { link: { label: 'LinkedIn', href: 'https://www.linkedin.com/in/tarikermis' }, text: 'Mein berufliches Profil.' },
        { link: { label: 'GitHub', href: 'https://github.com/tarikermis' }, text: 'Mein Profil mit dem Code dieser Website.' },
        { link: { label: 'Quelltext dieser Website', href: repository }, text: 'Der Code steht unter MIT-Lizenz. Porträt und Texte sind davon ausgenommen.' },
      ],
    },
  },
  en: {
    lang: 'en',
    path: '/en/about/',
    alternatePath: '/ueber-mich/',
    alternateLabel: 'DE',
    alternateName: 'Deutsch',
    seo: {
      title: 'About Tarik Ermis: software engineer and founder of n3tz',
      description: 'Who is behind tarikermis.com: software engineer since 2016 from Völklingen, founder of n3tz GmbH and builder of Griffi. With career, award and sources.',
      schemaName: 'About Tarik Ermis',
    },
    hero: {
      title: 'I’m Tarik Ermis, a software engineer from Völklingen and the founder of n3tz.',
      lead: 'I have built software since 2016. I started as an application developer, later led development teams and took an AI platform for a DAX-listed group into production. Since 2026 I build my own product with n3tz: Griffi, the digital office assistant for trades.',
      place: 'Völklingen, Saarland · on site or remote',
      portraitAlt: 'Tarik Ermis in a burgundy T-shirt outdoors, arms crossed',
    },
    profile: [
      { label: 'Based in', value: 'Völklingen, Saarland. On site in Saarland and nearby, otherwise remote.' },
      { label: 'Profession', value: 'Software engineer, trained application developer (Fachinformatiker)' },
      { label: 'Company', value: 'Founder of n3tz GmbH, Saarbrücken' },
      { label: 'Focus', value: 'AI assistants for the phone, the inbox and company knowledge' },
      { label: 'Languages', value: 'German, English, Turkish' },
    ],
    now: {
      title: 'What I work on.',
      items: [
        {
          title: 'Griffi and n3tz',
          text: 'With my company n3tz I build Griffi. Griffi answers calls and enquiries and prepares quotes, site measurements and invoices. Only what the business approves goes out.',
          links: [
            { label: 'See Griffi', href: 'https://griffi.ai/', own: true },
            { label: 'How Griffi answers calls', href: 'https://griffi.ai/en/ai-phone-assistant-trades/', own: true },
            { label: 'The n3tz founding team', href: 'https://n3tz.ai/en/about/', own: true },
          ],
        },
        {
          title: 'Projects for individual businesses',
          text: 'For individual businesses I build what takes office work off their hands: calls, emails, quotes, receipts and the link between their programs. I also build websites. Examples are on the home page under Work, and n3tz shows its websites on the web design page.',
          links: [
            { label: 'Work on the home page', href: '/en/#referenzen' },
            { label: 'Web design at n3tz', href: 'https://n3tz.ai/en/web-design/', own: true },
          ],
        },
        {
          title: 'A platform for a corporation',
          text: 'As a freelance developer I took an AI platform for more than 26,000 governance documents into production for a global industrial group (DAX). It has been live since March 2026. Idea, concept and prototype are mine. I do not name the group.',
          links: [],
        },
      ],
    },
    career: {
      title: 'My career.',
      entries: [
        { period: '2026 to today', role: 'Founder', org: 'n3tz GmbH, Saarbrücken', text: 'Building Griffi, from the phone system to billing.' },
        { period: 'From 2024', role: 'Freelance senior full-stack and AI developer', org: 'Global industrial group (DAX)', text: 'An AI platform for governance documents. In 2025 the prototype of an AI sales advisor for the group’s worldwide website followed, which I took to an MVP.' },
        { period: '2023 to 2024', role: 'Lead developer, employed', org: 'elunic AG, Munich', text: 'Custom industrial software for more than seven clients, with teams of up to ten people.' },
        { period: '2021 to 2023', role: 'Lead software engineer, freelance', org: 'LendeXe, DeFi lending protocol', text: 'Smart contracts and a full-stack app through to launch.' },
        { period: '2021 to 2022', role: 'Software engineer', org: 'Integr8 media GmbH', text: 'React Native apps and AI chatbots. This is where my work with AI began.' },
        { period: '2018 to 2021', role: 'Full-stack web developer', org: 'N4 Group Germany', text: 'Web applications with React and Node.js.' },
        { period: '2016 to 2018', role: 'Web developer in training', org: 'SUMITS Deutschland GmbH', text: 'WordPress websites and plugins.' },
      ],
      education: 'Trained as an application developer (Fachinformatiker für Anwendungsentwicklung) at TGBBZ 1 Saarbrücken (2016 to 2019). Before that the Fachhochschulreife with a focus on technical computer science at BBZ Völklingen (2014 to 2016).',
      stand: { iso: '2026-12-15', label: 'Details as of 15 December 2026' },
    },
    award: {
      title: 'Award at Startup Launchpad 2026.',
      paragraphs: [
        'At the Demo Day of Startup Launchpad 2026 on 22 September 2026, the n3tz team took third place in the Best Startup Pitches with Griffi and won the audience award.',
        'The programme is run by Triathlon at Saarland University. The organiser published the results on 23 September 2026.',
      ],
      source: { label: 'Press release by Triathlon, 23 September 2026 (German)', href: pressRelease, lang: 'de' },
    },
    sources: {
      title: 'Check it yourself.',
      intro: 'What this page says is confirmed, or told in more detail, in these places.',
      items: [
        { link: { label: 'Press release by Triathlon (German)', href: pressRelease, lang: 'de' }, text: 'The Demo Day and its awards, published by the organiser.' },
        { link: { label: 'n3tz.ai: About', href: 'https://n3tz.ai/en/about/', own: true }, text: 'The founding team of n3tz GmbH.' },
        { link: { label: 'LinkedIn', href: 'https://www.linkedin.com/in/tarikermis' }, text: 'My professional profile.' },
        { link: { label: 'GitHub', href: 'https://github.com/tarikermis' }, text: 'My profile, with the code of this website.' },
        { link: { label: 'Source code of this website', href: repository }, text: 'The code is under the MIT licence. The portrait and the texts are excluded.' },
      ],
    },
  },
};
