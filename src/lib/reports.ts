import { getCollection, type CollectionEntry } from 'astro:content';
import { fmtDate, type Lang } from './i18n';

/** ISO date (YYYY-MM-DD) parsed from the filename / entry id. */
export function isoFromId(id: string): string {
  return id.slice(0, 10);
}

export interface ReportMeta {
  entry: CollectionEntry<'reports'> | CollectionEntry<'reportsEn'>;
  iso: string;
  slug: string;
  label: string;
  /** Language of the report text. German if no translation exists yet. */
  contentLang: Lang;
}

/** All reports, newest first. Date comes from the filename, not frontmatter. */
export async function getReports(lang: Lang = 'de'): Promise<ReportMeta[]> {
  const german = await getCollection('reports');
  const english = lang === 'en' ? await getCollection('reportsEn') : [];
  const translations = new Map(english.map((entry) => [isoFromId(entry.id), entry]));
  return german
    .map((entry) => {
      const iso = isoFromId(entry.id);
      const translation = translations.get(iso);
      return {
        entry: translation ?? entry,
        iso,
        slug: iso,
        label: fmtDate(iso, lang),
        contentLang: (translation ? 'en' : 'de') as Lang,
      };
    })
    .sort((a, b) => b.iso.localeCompare(a.iso));
}

/** Plain-text excerpt from raw markdown, for RSS descriptions. */
export function excerpt(body: string | undefined, max = 280): string {
  if (!body) return '';
  const text = body
    .replace(/^#.*$/gm, '')            // headings
    .replace(/^>\s?/gm, '')            // blockquotes
    .replace(/^\s*\|.*$/gm, '')        // table rows
    .replace(/\*\*(.+?)\*\*/g, '$1')   // bold
    .replace(/\*(.+?)\*/g, '$1')       // italic
    .replace(/\[(.+?)\]\(.+?\)/g, '$1') // links
    .replace(/`(.+?)`/g, '$1')         // inline code
    .replace(/[#*_>`-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > max ? text.slice(0, max).trimEnd() + '…' : text;
}
