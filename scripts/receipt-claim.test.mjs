import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findReceiptTimeClaim } from './receipt-claim.mjs';

const page = (body, head = '') =>
  `<!doctype html><html lang="de"><head><title>Test</title>${head}</head><body><main>${body}</main></body></html>`;

// Reintroductions the build must reject.
const rejected = [
  ['German sentence, words', '.html', page('<p>In meinem eigenen Betrieb dauert die Belegarbeit statt rund zwei Stunden nur noch zehn Minuten im Monat.</p>')],
  ['English sentence, words', '.html', page('<p>In my own business, receipt work went from about two hours to ten minutes a month.</p>')],
  ['German digits', '.html', page('<p>Belege: von 2 Stunden auf 10 Minuten im Monat.</p>')],
  ['English digits', '.html', page('<p>Receipt processing now takes 10 minutes instead of 2 hours.</p>')],
  ['abbreviated units', '.html', page('<p>Belegverarbeitung: 2 h → 10 Min.</p>')],
  ['figure split over inline tags', '.html', page('<p>Receipts: <strong>2&nbsp;hours</strong> became <em>10 minutes</em>.</p>')],
  ['91 % in German', '.html', page('<p>Belegverarbeitung ist 91 % schneller.</p>')],
  ['91 % in English', '.html', page('<p>Receipt processing takes 91% less time.</p>')],
  ['91 Prozent, non-breaking space entity', '.html', page('<p>Die Zeit für Belege sank um 91&nbsp;Prozent.</p>')],
  ['91 % in a stat card, label in its own element', '.html', page('<div class="stat"><strong>91 %</strong><p>weniger Zeit bei Belegen</p></div>')],
  ['pilot client with receipt duration, German', '.html', page('<p>Ein Pilotkunde schafft seine Belege in 10 Minuten.</p>')],
  ['pilot client with receipt duration, English', '.html', page('<p>A pilot client files its receipts in 10 minutes.</p>')],
  ['before-and-after receipt time, German', '.html', page('<p>Vorher-nachher: Die Belegzeit im Monat.</p>')],
  ['before-and-after receipt time, English', '.html', page('<p>A before-and-after view of receipt time.</p>')],
  ['meta description', '.html', page('<p>Hallo.</p>', '<meta name="description" content="Griffi: Belege statt zwei Stunden in zehn Minuten.">')],
  ['image alt text', '.html', page('<img src="/a.png" alt="Receipt work: 91 % less time" width="1" height="1">')],
  ['JSON-LD string', '.html', page('<p>Hallo.</p>', '<script type="application/ld+json">{"@graph":[{"description":"Receipt work, 2 hours to 10 minutes."}]}</script>')],
  ['llms.txt', '.txt', 'Griffi\n\nIn meinem Betrieb: Belegarbeit von 2 Stunden auf 10 Minuten.\n'],
  ['JSON file', '.json', '{"description":"Belege: 91 % weniger Zeit"}'],
  ['inlined script string', '.js', 'const t = "Receipts: 2 hours to 10 minutes";'],
];

for (const [name, extension, content] of rejected) {
  test(`rejects: ${name}`, () => {
    const claim = findReceiptTimeClaim(content, extension);
    assert.ok(claim, 'expected the receipt time claim to be found');
    assert.ok(claim.rule && claim.excerpt);
  });
}

// Unrelated mentions of the same words and figures that must stay possible.
const allowed = [
  ['10 minute appointment', page('<p>Book a 10 minute appointment.</p>')],
  ['zehn Minuten Termin', page('<p>Ein Erstgespräch dauert zehn Minuten und ist kostenlos.</p>')],
  ['two hour workshop', page('<p>A two hour workshop for your team.</p>')],
  ['2 Stunden Anfahrt', page('<p>Von Völklingen sind es 2 Stunden bis Frankfurt.</p>')],
  ['unrelated pilot client', page('<p>With a pilot client from the joinery trade we tested the phone assistant.</p>')],
  ['Pilotkunde ohne Belege', page('<p>Ein Pilotkunde aus dem Handwerk testet den Telefonassistenten.</p>')],
  ['unrelated percentage', page('<p>91 % of the visitors come from Germany.</p>')],
  ['91 Prozent ohne Belege', page('<p>91 Prozent der Anrufe kommen vom Handy.</p>')],
  ['191 % is not 91 %', page('<p>Belege wachsen um 191 % im Jahr.</p>')],
  ['existing receipts copy', page('<p>Wir schauen, wo deine Belege heute ankommen: Mail, Papier, Fotos vom Handy. Fehlt ein Beleg, siehst du das vorher.</p>')],
  ['English receipts copy', page('<p>Receipts are collected, read and filed in order. At month end the folder for your accountant is ready.</p>')],
  ['receipts and a separate appointment', page('<p>Receipts are filed in order. Book a 10 minute appointment.</p>')],
  ['receipts, workshop and call in different paragraphs', page('<p>Receipts are filed in order, with a long extra sentence to keep this paragraph well above the short-text limit.</p><p>A two hour workshop for your team, planned with plenty of room for questions from everyone.</p><p>Book a 10 minute call whenever it suits you, we will find a slot together quickly.</p>')],
  ['belegt as a verb', page('<p>Das Team hat den dritten Platz belegt. Ich schreibe nur, was belegt ist, und Zahlen nur mit Quelle.</p>')],
  ['Belegschaft', page('<p>Die Belegschaft hat 10 Minuten Pause, die Pause dauert zehn Minuten.</p>')],
  ['before and after without receipts', page('<p>Before and after photos of a kitchen renovation, 2 hours from the site.</p>')],
  ['receipts with before/after but no time', page('<p>Receipts: before and after the audit we compare each folder.</p>')],
];

for (const [name, content] of allowed) {
  test(`allows: ${name}`, () => {
    assert.equal(findReceiptTimeClaim(content, '.html'), null);
  });
}

test('does not read an alt text together with an unrelated meta description', () => {
  const html = page(
    '<img src="/a.png" alt="Chart: 91 % retention" width="1" height="1">',
    '<meta name="description" content="Calls, emails, quotes and receipts.">',
  );
  assert.equal(findReceiptTimeClaim(html, '.html'), null);
});

test('allows plain text and JSON without the claim', () => {
  assert.equal(findReceiptTimeClaim('Griffi nimmt dir Belege ab.\nTermin: 10 Minuten.\n', '.txt'), null);
  assert.equal(findReceiptTimeClaim('{"description":"Receipts, calls and a 10 minute intro"}', '.json'), null);
  assert.equal(findReceiptTimeClaim('<style>.a{content:"91 %"}</style>', '.html'), null);
});
