// Compares an English report in Reports/en with its German original. Used by check.ts.

/** Fixed English section headings, so both languages keep the same structure. */
export const HEADINGS: Record<string, string> = {
  'Executive Summary': 'Executive Summary',
  'Neue Modelle & Research': 'New Models & Research',
  'Frameworks & Developer Tools': 'Frameworks & Developer Tools',
  'Neue Open-Source Libraries': 'New Open-Source Libraries',
  'Azure AI & Microsoft': 'Azure AI & Microsoft',
  'AI Produkte & Startups': 'AI Products & Startups',
  'Industry & Research': 'Industry & Research',
  'Business News': 'Business News',
  'Alle Quellen': 'All Sources',
  'Hinweise zur Verifikation': 'Verification Notes',
};

// Words that are frequent in German and do not occur in English prose.
const GERMAN = /(?<![\p{L}-])(und|für|fuer|ueber|koennen|verfuegbar|waehrend|mit|nicht|wird|werden|sind|ist|eine|einen|einem|jetzt|sowie|über|auch|oder|bei|zur|zum)(?![\p{L}-])/gu;

const urlsOf = (text: string) => (text.match(/https?:\/\/[^\s)\]|>"<`]+/g) ?? []).sort();
const count = (text: string, pattern: RegExp) => text.match(pattern)?.length ?? 0;

function germanLeftovers(text: string): string[] {
  const prose = text.replace(/https?:\/\/[^\s)\]|>"<`]+/g, '').replace(/`[^`]*`/g, '');
  const hits = [...prose.matchAll(GERMAN)];
  const words = count(prose, /\p{L}+/gu);
  // A quoted German title or product name is fine; whole untranslated passages are not.
  if (hits.length <= 3 || hits.length / words <= 0.003) return [];
  return hits.slice(0, 3).map((h) => prose.slice(Math.max(0, h.index - 40), h.index + 40).replace(/\s+/g, ' '));
}

export function compareMarkdown(de: string, en: string): string[] {
  const errors: string[] = [];
  const headings = (t: string) => [...t.matchAll(/^## (.+?)\s*$/gm)].map((m) => m[1]);
  const expected = headings(de).map((h) => HEADINGS[h] ?? h);
  const actual = headings(en);
  if (expected.join('|') !== actual.join('|')) {
    errors.push(`md: ## headings must be "${expected.join(' / ')}", got "${actual.join(' / ')}"`);
  }
  const structure: [string, RegExp][] = [
    ['### headings', /^### /gm],
    ['table rows', /^\s*\|/gm],
    ['list items', /^\s*(?:[-*]|\d+\.) /gm],
    ['horizontal rules', /^---\s*$/gm],
    ['🔴', /🔴/gu],
    ['🟡', /🟡/gu],
    ['🟢', /🟢/gu],
  ];
  for (const [name, pattern] of structure) {
    if (count(de, pattern) !== count(en, pattern)) {
      errors.push(`md: ${name}: ${count(de, pattern)} in German, ${count(en, pattern)} in English`);
    }
  }
  if (urlsOf(de).join('\n') !== urlsOf(en).join('\n')) errors.push('md: the URLs differ from the German original');
  for (const sample of germanLeftovers(en)) errors.push(`md: still German near "${sample}"`);
  return errors;
}

export function compareJson(de: unknown, en: unknown): string[] {
  const errors: string[] = [];
  const texts: string[] = [];

  const walk = (a: unknown, b: unknown, path: string, key: string) => {
    if (Array.isArray(a)) {
      if (!Array.isArray(b) || a.length !== b.length) {
        errors.push(`json: ${path} must be an array of length ${a.length}`);
        return;
      }
      a.forEach((value, i) => walk(value, b[i], `${path}[${i}]`, key));
    } else if (a !== null && typeof a === 'object') {
      if (b === null || typeof b !== 'object' || Array.isArray(b)) {
        errors.push(`json: ${path} must be an object`);
        return;
      }
      const left = a as Record<string, unknown>;
      const right = b as Record<string, unknown>;
      if (Object.keys(left).sort().join() !== Object.keys(right).sort().join()) {
        errors.push(`json: ${path} must have exactly the keys ${Object.keys(left).join(', ')}`);
        return;
      }
      for (const k of Object.keys(left)) walk(left[k], right[k], `${path}.${k}`, k);
    } else if (typeof a !== typeof b) {
      errors.push(`json: ${path} has a different type`);
    } else if (key === 'url' || key === 'relevance' || path === '$.date' || path === '$.period') {
      if (a !== b) errors.push(`json: ${path} must stay unchanged`);
    } else if (typeof b === 'string') {
      if (a !== '' && b.trim() === '') errors.push(`json: ${path} is empty`);
      texts.push(b);
    }
  };

  walk(de, en, '$', '');
  for (const sample of germanLeftovers(texts.join('\n'))) errors.push(`json: still German near "${sample}"`);
  return errors;
}
