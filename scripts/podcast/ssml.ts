import type { Speaker, Turn } from './script.ts';

export const VOICES: Record<Speaker, string> = {
  HOST: 'en-US-AvaMultilingualNeural',
  EXPERT: 'en-US-AndrewMultilingualNeural',
};

/** Spoken at the start of every episode; added here so the model cannot drop it. */
export const DISCLOSURE: Turn = {
  speaker: 'HOST',
  text: 'A quick note before we start: this podcast is AI-generated, including both voices.',
  sectionStart: false,
};

// Azure limits per request: 10 minutes of audio and 50 <voice> tags.
export const MAX_TURNS = 40;
export const MAX_CHARS = 5000;

/** Groups turns into requests without ever splitting a turn. */
export function chunkTurns(turns: Turn[], maxChars = MAX_CHARS, maxTurns = MAX_TURNS): Turn[][] {
  const chunks: Turn[][] = [];
  let chunk: Turn[] = [];
  let chars = 0;
  for (const turn of turns) {
    if (chunk.length && (chunk.length >= maxTurns || chars + turn.text.length > maxChars)) {
      chunks.push(chunk);
      chunk = [];
      chars = 0;
    }
    chunk.push(turn);
    chars += turn.text.length;
  }
  if (chunk.length) chunks.push(chunk);
  return chunks;
}

export const escapeXml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function buildSsml(turns: Turn[]): string {
  const voices = turns.map((turn) => {
    const lead = turn.sectionStart ? '<break time="700ms"/>' : '';
    return `<voice name="${VOICES[turn.speaker]}">${lead}${escapeXml(turn.text)}<break time="300ms"/></voice>`;
  });
  return `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="en-US">\n${voices.join('\n')}\n</speak>`;
}
