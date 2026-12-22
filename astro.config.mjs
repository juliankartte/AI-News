// @ts-check
import { defineConfig } from 'astro/config';
// Since Astro 7 the default Markdown processor is Sätteri; our own rehype plugins need the unified processor.
import { unified } from '@astrojs/markdown-remark';

// Wraps every <table> in <div class="table-wrap"> so wide report tables can scroll
// horizontally instead of being clipped at the right edge (issue #22).
// Dependency-free hast walker — no unist-util-visit needed.
function rehypeTableWrap() {
  return (tree) => {
    const walk = (node) => {
      if (!node.children) return;
      node.children = node.children.map((child) => {
        walk(child);
        if (child.type === 'element' && child.tagName === 'table') {
          return {
            type: 'element',
            tagName: 'div',
            properties: { className: ['table-wrap'] },
            children: [child],
          };
        }
        return child;
      });
    };
    walk(tree);
  };
}

// Gives every h2/h3 a stable, slug-based id so sections can be deep-linked
// (#10 Copy-Link pro Sektion) and listed in the TOC (#09). Dependency-free:
// gathers the heading text, slugifies it (umlaut-safe) and dedupes per page.
function rehypeHeadingIds() {
  const slugify = (text, and) =>
    text
      .toLowerCase()
      .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
      .replace(/&/g, and)
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

  const textOf = (node) => {
    if (node.type === 'text') return node.value;
    if (node.children) return node.children.map(textOf).join('');
    return '';
  };

  return (tree, file) => {
    const and = /[\\/]Reports[\\/]en[\\/]/.test(file.path ?? '') ? ' and ' : ' und ';
    const seen = new Map();
    const walk = (node) => {
      if (!node.children) return;
      for (const child of node.children) {
        if (
          child.type === 'element' &&
          (child.tagName === 'h2' || child.tagName === 'h3') &&
          !(child.properties && child.properties.id)
        ) {
          let slug = slugify(textOf(child), and) || 'abschnitt';
          const n = seen.get(slug) ?? 0;
          seen.set(slug, n + 1);
          if (n > 0) slug = `${slug}-${n}`;
          child.properties = { ...(child.properties || {}), id: slug };
        }
        walk(child);
      }
    };
    walk(tree);
  };
}

// The reports are headed "AI Weekly Report — <date>"; the site brand is "AI Under the Hood",
// so the headline is shortened at build time instead of editing every report.
function rehypeReportTitle() {
  return (tree) => {
    for (const node of tree.children) {
      const text = node.tagName === 'h1' ? node.children?.[0] : undefined;
      if (text?.type === 'text') text.value = text.value.replace(/^AI Weekly Report/, 'Weekly Report');
    }
  };
}

// GitHub Pages: served at https://juliankartte.github.io/aiunderthehood/
// -> site = origin, base = repo subpath. import.meta.env.BASE_URL becomes "/aiunderthehood/".
export default defineConfig({
  site: 'https://juliankartte.github.io',
  base: '/aiunderthehood',
  trailingSlash: 'always',
  build: { format: 'directory' },
  markdown: {
    processor: unified({
      rehypePlugins: [rehypeReportTitle, rehypeHeadingIds, rehypeTableWrap],
    }),
  },
});
