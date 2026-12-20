export type Speaker = 'HOST' | 'EXPERT';
export interface Turn { speaker: Speaker; text: string; sectionStart: boolean }
export interface ParsedScript { turns: Turn[]; errors: string[] }

/** One turn per line ("HOST: ..." / "EXPERT: ..."), sections start with "## ". */
export function parseScript(source: string): ParsedScript {
  const turns: Turn[] = [];
  const errors: string[] = [];
  let sectionStart = false;

  source.split('\n').forEach((raw, i) => {
    const line = raw.trim();
    if (!line) return;
    if (line.startsWith('## ')) { sectionStart = true; return; }

    const match = line.match(/^(HOST|EXPERT):\s+(.+)$/);
    if (!match) {
      errors.push(`line ${i + 1}: expected "## ", "HOST: " or "EXPERT: "`);
      return;
    }
    const text = match[2];
    if (/https?:\/\/|www\./i.test(text)) errors.push(`line ${i + 1}: URL in spoken text`);
    if (/[*`[\]]/.test(text)) errors.push(`line ${i + 1}: markdown in spoken text`);
    turns.push({ speaker: match[1] as Speaker, text, sectionStart });
    sectionStart = false;
  });

  if (!turns.length) errors.push('script has no turns');
  return { turns, errors };
}

export const wordCount = (turns: Turn[]) =>
  turns.reduce((n, turn) => n + turn.text.split(/\s+/).filter(Boolean).length, 0);
