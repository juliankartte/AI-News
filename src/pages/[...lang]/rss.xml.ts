import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getReports, excerpt } from '../../lib/reports';
import { langPaths, rootPath, UI, type Lang } from '../../lib/i18n';

export const getStaticPaths = () => langPaths();

// Build-time RSS feed (covers issue #15's core). Served at /aiunderthehood/rss.xml and /aiunderthehood/en/rss.xml
export async function GET(context: APIContext) {
  const lang = context.props.lang as Lang;
  const reports = await getReports(lang);

  return rss({
    title: 'AI Under the Hood — Weekly',
    description: UI[lang].feedDescription,
    site: context.site ?? 'https://juliankartte.github.io',
    items: reports.map((r) => ({
      title: `Weekly — ${r.label}`,
      pubDate: new Date(r.iso),
      link: `${rootPath(lang)}reports/${r.slug}/`,
      description: excerpt(r.entry.body),
    })),
    customData: `<language>${lang}</language>`,
  });
}
