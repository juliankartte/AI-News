// UI texts and helpers for the two site languages. German lives at /, English at /en/.
// Also imported by client scripts, so this module must not use any server-only code.

export type Lang = 'de' | 'en';

export const LANGS: Lang[] = ['de', 'en'];

/** getStaticPaths entries for pages under src/pages/[...lang]/. */
export const langPaths = () =>
  LANGS.map((lang) => ({ params: { lang: lang === 'de' ? undefined : lang }, props: { lang } }));

/** Start URL of a language, e.g. "/aiunderthehood/" or "/aiunderthehood/en/". */
export const rootPath = (lang: Lang) => `${import.meta.env.BASE_URL}${lang === 'en' ? 'en/' : ''}`;

/** Language of the current page, for client scripts. */
export const pageLang = (): Lang => (document.documentElement.lang === 'en' ? 'en' : 'de');

const MONTHS: Record<Lang, string[]> = {
  de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};

/** "12. Juni 2026" or "June 12, 2026" from an ISO date string. */
export function fmtDate(iso: string, lang: Lang = 'de'): string {
  const [y, m, d] = iso.split('-').map(Number);
  const month = MONTHS[lang][m - 1];
  return lang === 'en' ? `${month} ${d}, ${y}` : `${d}. ${month} ${y}`;
}

/** "Juni 2026" from "2026-06". */
export function fmtMonth(key: string, lang: Lang): string {
  const [y, m] = key.split('-').map(Number);
  return `${MONTHS[lang][m - 1]} ${y}`;
}

const de = {
  tagline: 'Wöchentliche News und Podcasts für AI Engineers',
  language: 'Sprache',
  themeLabel: 'Hell-/Dunkelmodus umschalten',
  themeTitle: 'Hell / Dunkel',
  search: 'Suche',
  searchPlaceholder: 'Reports durchsuchen…',
  searchPlaceholderPodcast: 'Folgen durchsuchen…',
  searchPlaceholderAll: 'Alles durchsuchen…',
  searchClear: 'Suche leeren',
  navNews: 'News',
  monthFilter: 'Nach Monat filtern',
  allMonths: 'Alle Zeiträume',
  isNew: 'Neu',

  close: 'Schließen',
  quote: (q: string) => `„${q}“`,
  noHits: 'Keine Treffer für',
  hits: (n: number) => `${n} ${n === 1 ? 'Report' : 'Reports'} für`,
  hitsEpisodes: (n: number) => `${n} ${n === 1 ? 'Folge' : 'Folgen'} für`,
  hitsAll: (n: number) => `${n} ${n === 1 ? 'Treffer' : 'Treffer'} für`,
  noResults: 'Keine Ergebnisse gefunden.',
  tipLabel: 'Tipp:',
  tip: 'Versuche einen kürzeren oder allgemeineren Begriff.',
  openReport: 'Report öffnen',
  openEpisode: 'Folge öffnen',
  searchPreparing: 'Suche wird vorbereitet…',
  searchBuildOnly: 'Suche ist nur im Build verfügbar',

  overviewTitle: 'Weekly — Übersicht',
  overviewSub: (n: number) => `${n} Reports · KI-Neuigkeiten für AI Engineers im Microsoft Partner Umfeld`,
  readReport: 'Report lesen',
  noSummary: 'Kein Executive Summary verfügbar.',

  onThisPage: 'Auf dieser Seite',
  toc: 'Inhaltsverzeichnis',
  filter: 'Filter:',
  all: 'Alle',
  none: 'Keine',
  high: 'Hoch',
  medium: 'Mittel',
  low: 'Gering',
  print: 'Drucken / Als PDF',
  printLabel: 'Report drucken oder als PDF speichern',
  copySection: 'Link zu diesem Abschnitt kopieren',

  feedDescription: 'Wöchentliche KI-Neuigkeiten für AI Engineers im Microsoft Partner Umfeld',

  home: {
    lead: 'Wöchentliche KI-News und technische Deep Dives für AI Engineers. Recherchiert, geschrieben und veröffentlicht von KI-Agenten, von der Quelle bis zur Website.',
    ctaNews: 'News lesen',
    ctaPodcast: 'Podcast hören',
    ctaGithub: 'Auf GitHub ansehen',
    howTitle: 'So entsteht es',
    news: {
      title: 'News',
      tag: 'Jeden Freitag · Deutsch und Englisch',
      text: 'Ein wöchentlicher Report über alles, was in den letzten sieben Tagen in der KI passiert ist, mit Schwerpunkt auf dem Microsoft- und Azure-Umfeld. Jede Meldung hat eine Relevanzstufe und verlinkt auf ihre Quelle.',
      points: ['Neue Modelle und Research', 'Frameworks und Entwicklerwerkzeuge', 'Open-Source-Bibliotheken', 'Azure AI und Microsoft', 'Produkte, Industrie und Business'],
      how: [
        'Jeden Freitag startet ein Claude-Agent und verteilt die Recherche auf sieben Teilagenten, die parallel arbeiten.',
        'Jeder liest die Primärquellen im Volltext. Meldungen ohne Beleg oder älter als sieben Tage fliegen raus.',
        'Der Hauptagent baut daraus den Report, übersetzt ihn ins Englische und veröffentlicht ihn.',
      ],
      count: (n: number, date: string) => `${n} Reports · neuester vom ${date}`,
      cta: 'Zu den News',
    },
    podcast: {
      title: 'Podcast',
      tag: 'Montags und mittwochs · Englisch',
      text: 'Technische Deep Dives zu KI-Modellen, Agenten und Entwicklerwerkzeugen: wie es funktioniert, was belegt ist und wann sich der Einsatz lohnt. Ein Gespräch zwischen Host und Fachstimme.',
      points: ['Ein Thema pro Folge', 'Mechanik, Belege und Grenzen, Praxis', 'Quellen bei jeder Folge'],
      how: [
        'Zweimal pro Woche wählt ein Claude-Agent das nächste Thema aus der Warteschlange.',
        'Drei Teilagenten recherchieren parallel: Mechanik, Belege und Grenzen, Praxis. Ein zweiter Durchgang prüft das Skript und korrigiert es.',
        'Eine GitHub Action vertont es mit Azure Speech und veröffentlicht die Folge im Feed, bei Spotify und hier.',
      ],
      count: (n: number, date: string) => `${n} ${n === 1 ? 'Folge' : 'Folgen'} · neueste vom ${date}`,
      cta: 'Zum Podcast',
    },
    arch: {
      title: 'Die Pipeline',
      sub: 'Alles läuft automatisch und ist im GitHub-Repository versioniert.',
      cols: ['Auslöser', 'Recherche', 'Repository', 'Veröffentlichung', 'Ergebnis'],
      news: {
        trigger: ['Freitag, 01:00', 'Ein geplanter Lauf startet den Agenten.'],
        research: ['Claude-Agent', 'Sieben Teilagenten recherchieren parallel Primärquellen.'],
        publish: ['GitHub Action', 'Baut Website, Suchindex und RSS-Feed.'],
        result: ['Website', 'Deutsch und Englisch, mit Suche und RSS.'],
      },
      podcast: {
        trigger: ['Montag und Mittwoch, 01:00', 'Ein geplanter Lauf startet den Agenten.'],
        research: ['Claude-Agent', 'Drei Teilagenten recherchieren, ein Review korrigiert das Skript.'],
        publish: ['GitHub Action', 'Azure Speech vertont das Skript, die MP3 liegt in Azure Blob Storage.'],
        result: ['Spotify und RSS', 'Dazu die Folge hier auf der Seite.'],
      },
      repo: ['GitHub-Repository', 'Reports, Skripte und Metadaten, versioniert auf main.'],
    },
    oss: {
      title: 'Offen einsehbar',
      text: 'Website, Skripte und alle Inhalte liegen im öffentlichen GitHub-Repository.',
      cta: 'Repository ansehen',
    },
    disclaimer: 'Alle Inhalte sind KI-generiert. Fehler sind möglich, die Quellen stehen bei jedem Eintrag.',
  },

  podcast: {
    subtitle: 'Technische Deep Dives auf Englisch: wie KI-Systeme funktionieren und wann man sie einsetzt.',
    note: 'Alle Folgen sind KI-generiert, einschließlich beider Stimmen.',
    spotify: 'Auf Spotify anhören',
    apple: 'In Apple Podcasts anhören',
    topic: 'Pro Folge ein Thema rund um KI-Modelle, Agenten und Entwicklerwerkzeuge: wie es funktioniert, was belegt ist und wann sich der Einsatz lohnt.',
    days: 'Montags & mittwochs',
    language: 'Auf Englisch',
    episodes: 'Folgen',
    empty: 'Die erste Folge ist noch in Arbeit.',
    minutes: (n: number) => `${n} Min.`,
    sources: (n: number) => `Quellen (${n})`,
    more: 'Mehr',
    less: 'Weniger',
    play: 'Abspielen',
    pause: 'Pausieren',
  },
};

const en: typeof de = {
  tagline: 'Weekly News and Podcasts for AI Engineers',
  language: 'Language',
  themeLabel: 'Toggle light/dark mode',
  themeTitle: 'Light / Dark',
  search: 'Search',
  searchPlaceholder: 'Search reports…',
  searchPlaceholderPodcast: 'Search episodes…',
  searchPlaceholderAll: 'Search everything…',
  searchClear: 'Clear search',
  navNews: 'News',
  monthFilter: 'Filter by month',
  allMonths: 'All months',
  isNew: 'New',

  close: 'Close',
  quote: (q: string) => `“${q}”`,
  noHits: 'No matches for',
  hits: (n: number) => `${n} ${n === 1 ? 'report' : 'reports'} for`,
  hitsEpisodes: (n: number) => `${n} ${n === 1 ? 'episode' : 'episodes'} for`,
  hitsAll: (n: number) => `${n} ${n === 1 ? 'result' : 'results'} for`,
  noResults: 'No results found.',
  tipLabel: 'Tip:',
  tip: 'Try a shorter or more general term.',
  openReport: 'Open report',
  openEpisode: 'Open episode',
  searchPreparing: 'Preparing search…',
  searchBuildOnly: 'Search is only available in the built site',

  overviewTitle: 'Weekly — Overview',
  overviewSub: (n: number) => `${n} reports · AI news for AI engineers in the Microsoft partner ecosystem`,
  readReport: 'Read report',
  noSummary: 'No executive summary available.',

  onThisPage: 'On this page',
  toc: 'Table of contents',
  filter: 'Filter:',
  all: 'All',
  none: 'None',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
  print: 'Print / Save as PDF',
  printLabel: 'Print the report or save it as PDF',
  copySection: 'Copy link to this section',

  feedDescription: 'Weekly AI news for AI engineers in the Microsoft partner ecosystem',

  home: {
    lead: 'Weekly AI news and technical deep dives for AI engineers. Researched, written and published by AI agents, from source to site.',
    ctaNews: 'Read the news',
    ctaPodcast: 'Listen to the podcast',
    ctaGithub: 'View on GitHub',
    howTitle: 'How it is made',
    news: {
      title: 'News',
      tag: 'Every Friday · German and English',
      text: 'A weekly report on everything that happened in AI over the past seven days, with a focus on the Microsoft and Azure ecosystem. Every item has a relevance rating and links to its source.',
      points: ['New models and research', 'Frameworks and developer tools', 'Open-source libraries', 'Azure AI and Microsoft', 'Products, industry and business'],
      how: [
        'Every Friday a Claude agent starts and splits the research across seven subagents working in parallel.',
        'Each one reads the primary sources in full. Items without evidence or older than seven days are dropped.',
        'The lead agent assembles the report, translates it into English and publishes it.',
      ],
      count: (n: number, date: string) => `${n} reports · latest from ${date}`,
      cta: 'Go to the news',
    },
    podcast: {
      title: 'Podcast',
      tag: 'Mondays and Wednesdays · English',
      text: 'Technical deep dives into AI models, agents and developer tools: how it works, what the evidence shows and when it is worth using. A conversation between a host and an expert.',
      points: ['One topic per episode', 'Mechanism, evidence and limits, practice', 'Sources with every episode'],
      how: [
        'Twice a week a Claude agent picks the next topic from the queue.',
        'Three subagents research in parallel: mechanism, evidence and limits, practice. A second pass reviews the script and corrects it.',
        'A GitHub Action voices it with Azure Speech and publishes the episode to the feed, Spotify and this site.',
      ],
      count: (n: number, date: string) => `${n} ${n === 1 ? 'episode' : 'episodes'} · latest from ${date}`,
      cta: 'Go to the podcast',
    },
    arch: {
      title: 'The pipeline',
      sub: 'Everything runs automatically and is versioned in the GitHub repository.',
      cols: ['Trigger', 'Research', 'Repository', 'Publishing', 'Result'],
      news: {
        trigger: ['Friday, 01:00', 'A scheduled run starts the agent.'],
        research: ['Claude agent', 'Seven subagents research primary sources in parallel.'],
        publish: ['GitHub Action', 'Builds the website, search index and RSS feed.'],
        result: ['Website', 'German and English, with search and RSS.'],
      },
      podcast: {
        trigger: ['Monday and Wednesday, 01:00', 'A scheduled run starts the agent.'],
        research: ['Claude agent', 'Three subagents research, a review corrects the script.'],
        publish: ['GitHub Action', 'Azure Speech voices the script, the MP3 lives in Azure Blob Storage.'],
        result: ['Spotify and RSS', 'Plus the episode here on the site.'],
      },
      repo: ['GitHub repository', 'Reports, scripts and metadata, versioned on main.'],
    },
    oss: {
      title: 'Open to inspect',
      text: 'The website, scripts and all content live in the public GitHub repository.',
      cta: 'View the repository',
    },
    disclaimer: 'All content is AI-generated. Mistakes are possible, every item lists its sources.',
  },

  podcast: {
    subtitle: 'Technical deep dives: how AI systems work and when to use them.',
    note: 'All episodes are AI-generated, including both voices.',
    spotify: 'Listen on Spotify',
    apple: 'Listen on Apple Podcasts',
    topic: 'One topic per episode around AI models, agents and developer tools: how it works, what the evidence shows and when it is worth using.',
    days: 'Mondays & Wednesdays',
    language: 'In English',
    episodes: 'Episodes',
    empty: 'The first episode is still in the works.',
    minutes: (n: number) => `${n} min`,
    sources: (n: number) => `Sources (${n})`,
    more: 'More',
    less: 'Less',
    play: 'Play',
    pause: 'Pause',
  },
};

export const UI: Record<Lang, typeof de> = { de, en };
