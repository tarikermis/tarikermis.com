// Detects one specific claim: how much faster receipt processing became, as a time comparison (two hours to ten
// minutes) or as a percentage (91 %). The claim is not part of what this site says, so the build rejects it in German
// and English, in visible text, structured data, meta tags, alt text and the plain text files.
//
// The check is scoped on purpose. A duration, a percentage or the word "pilot" is fine on its own. A claim needs
// receipt context in the same sentence (or paragraph, for the two-figure comparison) as the figure.

const RECEIPT =
  /\p{L}*Beleg(?!schaft)|\p{L}+beleg(?!schaft|t\b|te\b|ten\b)|BELEG|Quittung|Kassenbon|\b[Rr]eceipts?\b|\bRECEIPTS?\b/u;

const TWO_HOURS =
  /(?<![\p{L}\d.,])(?:2|zwei|two)(?:[.,]0)?[\s-]*(?:h|hrs?|std|stunden?|hours?)(?!\p{L})|(?<![\p{L}\d.,])(?:120|hundertzwanzig)[\s-]*(?:min|mins|minuten?|minutes?)(?!\p{L})/iu;
const TEN_MINUTES = /(?<![\p{L}\d.,])(?:10|zehn|ten)[\s-]*(?:min|mins|minuten?|minutes?)(?!\p{L})/iu;
const NINETY_ONE_PERCENT =
  /(?<![\p{L}\d.,])(?:91(?:[.,]0+)?|einundneunzig|ninety[\s-]one)[\s-]*(?:%|prozent|percent|per[\s-]?cent)/iu;
const PILOT = /Pilot(?:kund|betrieb|anwender)\p{L}*|\bpilot[\s-]+(?:client|customer|business|user)s?\b/iu;
const BEFORE_AFTER = /vorher[\s-]*nachher|before[\s-]*(?:and|&|\/)[\s-]*after/i;
const TIME_WORD = /\b(?:time|duration|hours?|minutes?)\b|(?:zeit|dauer|stunden?|minuten?)\b/i;

const NAMED_ENTITIES = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", shy: '', thinsp: ' ', ensp: ' ', emsp: ' ' };

function decodeEntities(text) {
  return text
    .replace(/&#x([\da-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&([a-z]+);/gi, (whole, name) => NAMED_ENTITIES[name.toLowerCase()] ?? whole)
    .replace(/­/g, '');
}

function jsonStrings(text) {
  const strings = [];
  const walk = (node) => {
    if (typeof node === 'string') strings.push(node);
    else if (Array.isArray(node)) node.forEach(walk);
    else if (node && typeof node === 'object') Object.values(node).forEach(walk);
  };
  try {
    walk(JSON.parse(text));
    return strings;
  } catch {
    return text.split(/"/);
  }
}

// Returns groups of blocks. Neighbouring blocks are only compared inside one group: the visible text of a page is one
// group, and every attribute value or structured-data string is a group of its own, so an alt text is never read
// together with an unrelated meta description.
function toGroups(content, extension) {
  const groups = [];
  const split = (text) =>
    text
      .split(/\n+/)
      .map((part) => part.replace(/\s+/g, ' ').trim())
      .filter(Boolean);
  const isolated = (text) => {
    const blocks = split(text);
    if (blocks.length) groups.push(blocks);
  };

  if (extension === '.html') {
    let html = content;
    html = html.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gi, (_, body) => {
      jsonStrings(body).forEach(isolated);
      return '\n';
    });
    html = html.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '\n');
    // Text that lives in attributes: meta descriptions, alt text, titles, labels.
    for (const match of html.matchAll(/\s(?:content|alt|title|aria-label|aria-description|label|placeholder)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
      isolated(decodeEntities(match[1] ?? match[2]));
    }
    // Inline tags do not break a sentence; every other tag ends a block.
    html = html.replace(/<\/?(?:a|abbr|b|bdi|bdo|cite|code|data|dfn|em|i|kbd|mark|q|s|small|span|strong|sub|sup|time|u|var|wbr)\b[^>]*>/gi, ' ');
    isolated(decodeEntities(html.replace(/<[^>]*>/g, '\n')));
  } else if (extension === '.json' || extension === '.webmanifest') {
    jsonStrings(content).forEach(isolated);
  } else if (extension === '.js' || extension === '.css') {
    content.split(/["'`]/).forEach(isolated);
  } else {
    isolated(content);
  }
  return groups;
}

const SHORT = 60;

// Candidate scopes. Block scope: a paragraph, list item or string value. Sentence scope: one sentence, widened to its
// neighbours when it is short, because a figure and its label are often split into two small elements.
function* scopes(groups) {
  for (const blocks of groups) {
    for (let i = 0; i < blocks.length; i += 1) {
      const block = blocks[i];
      yield { text: block, blockScope: true };
      const sentences = block.split(/(?<=[.!?])\s+/);
      for (let j = 0; j < sentences.length; j += 1) {
        const wide = sentences[j].length < SHORT ? sentences.slice(Math.max(0, j - 1), j + 2) : [sentences[j]];
        yield { text: wide.join(' ') };
      }
      if (block.length < SHORT) yield { text: [blocks[i - 1], block, blocks[i + 1]].filter(Boolean).join(' ') };
    }
  }
}

function classify(text, blockScope) {
  if (!RECEIPT.test(text)) return null;
  const twoHours = TWO_HOURS.test(text);
  const tenMinutes = TEN_MINUTES.test(text);
  if (blockScope) return twoHours && tenMinutes ? 'receipt time from two hours to ten minutes' : null;
  if (NINETY_ONE_PERCENT.test(text)) return '91 % linked to receipt processing';
  if (PILOT.test(text) && (twoHours || tenMinutes)) return 'pilot client duration for receipt processing';
  if (BEFORE_AFTER.test(text) && (twoHours || tenMinutes || TIME_WORD.test(text))) return 'before-and-after receipt time';
  return null;
}

/**
 * @param {string} content file content
 * @param {string} extension file extension including the dot, e.g. ".html"
 * @returns {{ rule: string, excerpt: string } | null}
 */
export function findReceiptTimeClaim(content, extension) {
  for (const { text, blockScope } of scopes(toGroups(content, extension))) {
    const rule = classify(text, blockScope);
    if (rule) return { rule, excerpt: text.length > 140 ? `${text.slice(0, 137)}...` : text };
  }
  return null;
}
