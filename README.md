# AI Under the Hood

Weekly AI news for AI engineers and a podcast with technical deep dives. Both are researched and written by AI.

**[Read the news](https://juliankartte.github.io/aiunderthehood/en/news/)** ([Deutsch](https://juliankartte.github.io/aiunderthehood/news/))  
**[Listen to the podcast on Spotify](https://open.spotify.com/show/0oIkKi5NieRbLTUuHae2VM)**

## Weekly: the news

A new report every Friday, covering the past seven days with a focus on the Microsoft ecosystem:

- New models and research
- Frameworks and developer tools
- New open-source libraries
- Azure AI and Microsoft
- AI products and startups
- Industry, policy and business news

Every item has a relevance rating and a link to its source. The site is available in German and English, with full-text search and RSS feeds ([English](https://juliankartte.github.io/aiunderthehood/en/rss.xml), [German](https://juliankartte.github.io/aiunderthehood/rss.xml)).

## Podcast

Each episode takes one topic around AI models, agents and developer tools and goes deep: how it works, what the evidence shows, where the limits are and when it is worth using.

|          |                                                     |
|----------|-----------------------------------------------------|
| Schedule | Two episodes per week, Mondays and Wednesdays       |
| Length   | About 20 minutes                                    |
| Language | English                                             |
| Format   | A conversation between a host and an expert         |

Listen on [Spotify](https://open.spotify.com/show/0oIkKi5NieRbLTUuHae2VM) or on the [episode page](https://juliankartte.github.io/aiunderthehood/en/podcast/), which also lists the sources of every episode.

Scripts and voices are AI-generated. Mistakes are possible, so check the linked sources if it matters.

## How it works

Scheduled Claude agents research and write the content and commit it to this repository. A GitHub Action turns new episode scripts into audio with Azure Speech, then builds the site with [Astro](https://astro.build) and deploys it to GitHub Pages.

```
Reports/        weekly reports (German), Markdown plus JSON metadata
Reports/en/     English translations, same filenames
Podcast/        topics, episode metadata, scripts and audio info
src/            website
scripts/        audio generation and content checks
```

## Development

Requires Node.js 24.

```bash
npm ci
npm run dev             # local dev server (search needs a build)
npm run build           # site and search index in dist/
npm test                # tests for the scripts
npm run reports:check   # compare English reports with the German originals
npm run podcast:check   # validate episode metadata and scripts
```
