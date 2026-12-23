// Turns podcast scripts into MP3s.
//   npm run podcast:audio                         all pending episodes: synthesize, upload, record
//   npm run podcast:audio -- --list-pending       print ids of pending episodes
//   npm run podcast:audio -- --script x.md        one script to a local MP3, nothing is uploaded
// Env: SPEECH_KEY, SPEECH_REGION, STORAGE_ACCOUNT, STORAGE_CONTAINER
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { audioPath, pendingEpisodes } from '../../src/lib/episodes.ts';
import { parseScript, type Turn } from './script.ts';
import { DISCLOSURE, MAX_CHARS, buildSsml, chunkTurns } from './ssml.ts';

const SAMPLE_RATE = 24000;
const BYTES_PER_SECOND = SAMPLE_RATE * 2; // 16 bit mono

export interface SpeechOptions {
  key: string;
  region: string;
  maxChars?: number;
  fetchFn?: typeof fetch;
  sleep?: (ms: number) => Promise<unknown>;
}

async function requestPcm(ssml: string, options: SpeechOptions): Promise<Buffer> {
  const { key, region, fetchFn = fetch, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) } = options;
  const delays = [5, 15, 30, 60];

  for (let attempt = 0; ; attempt++) {
    const response = await fetchFn(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': key,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': `raw-24khz-16bit-mono-pcm`,
        'User-Agent': 'ai-news-podcast',
      },
      body: ssml,
    });
    if (response.ok) return Buffer.from(await response.arrayBuffer());

    const retryable = response.status === 429 || response.status >= 500;
    if (!retryable || attempt >= delays.length) {
      throw new Error(`Speech request failed: ${response.status} ${response.statusText}`);
    }
    const retryAfter = Number(response.headers.get('retry-after'));
    await sleep((retryAfter || delays[attempt]) * 1000);
  }
}

/** Sequential on purpose: F0 allows 20 requests per minute. */
export async function synthesizePcm(turns: Turn[], options: SpeechOptions): Promise<Buffer> {
  const parts: Buffer[] = [];
  for (const chunk of chunkTurns([DISCLOSURE, ...turns], options.maxChars ?? MAX_CHARS)) {
    parts.push(await requestPcm(buildSsml(chunk), options));
  }
  return Buffer.concat(parts);
}

/** Encodes once over the whole episode, so chunk borders do not click and loudness is even. */
function encodeMp3(pcm: Buffer, title: string, target: string) {
  const dir = mkdtempSync(join(tmpdir(), 'podcast-'));
  try {
    const source = join(dir, 'audio.pcm');
    writeFileSync(source, pcm);
    execFileSync('ffmpeg', [
      '-y', '-loglevel', 'error',
      '-f', 's16le', '-ar', String(SAMPLE_RATE), '-ac', '1', '-i', source,
      '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11',
      '-ar', String(SAMPLE_RATE), '-b:a', '96k',
      '-metadata', `title=${title}`,
      target,
    ], { stdio: 'inherit' });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

async function scriptToMp3(scriptFile: string, title: string, target: string, options: SpeechOptions) {
  const { turns, errors } = parseScript(readFileSync(scriptFile, 'utf-8'));
  if (errors.length) throw new Error(`${scriptFile}: ${errors.join('; ')}`);
  const pcm = await synthesizePcm(turns, options);
  encodeMp3(pcm, title, target);
  return { bytes: statSync(target).size, durationSeconds: Math.round(pcm.length / BYTES_PER_SECOND) };
}

function upload(file: string, blobName: string, account: string, container: string): string {
  execFileSync('az', [
    'storage', 'blob', 'upload',
    '--account-name', account, '--container-name', container, '--name', blobName,
    '--file', file, '--content-type', 'audio/mpeg', '--overwrite', 'true',
    '--auth-mode', 'login', '--only-show-errors', '--output', 'none',
  ], { stdio: 'inherit' });
  return `https://${account}.blob.core.windows.net/${container}/${blobName}`;
}

// Upper limit per run: protects the Speech quota and the storage if episodes.json is manipulated.
const MAX_EPISODES_PER_RUN = 5;

async function main() {
  const { values } = parseArgs({
    options: {
      'list-pending': { type: 'boolean' },
      script: { type: 'string' },
      out: { type: 'string', default: '.local/hoerprobe' },
      'max-chars': { type: 'string' },
    },
  });

  if (values['list-pending']) {
    for (const episode of pendingEpisodes().slice(0, MAX_EPISODES_PER_RUN)) console.log(episode.id);
    return;
  }

  const key = process.env.SPEECH_KEY;
  if (!key) throw new Error('SPEECH_KEY is not set');
  const options: SpeechOptions = {
    key,
    region: process.env.SPEECH_REGION || 'germanywestcentral',
    maxChars: values['max-chars'] ? Number(values['max-chars']) : undefined,
  };

  if (values.script) {
    mkdirSync(values.out!, { recursive: true });
    const name = basename(values.script, '.md');
    const target = join(values.out!, `${name}.mp3`);
    const result = await scriptToMp3(values.script, name, target, options);
    console.log(`${target}: ${result.durationSeconds} s, ${result.bytes} bytes`);
    return;
  }

  const account = process.env.STORAGE_ACCOUNT || 'saainews';
  const container = process.env.STORAGE_CONTAINER || 'podcast';
  const failed: string[] = [];

  for (const episode of pendingEpisodes().slice(0, MAX_EPISODES_PER_RUN)) {
    const dir = mkdtempSync(join(tmpdir(), 'podcast-mp3-'));
    try {
      const mp3 = join(dir, `${episode.id}.mp3`);
      const result = await scriptToMp3(episode.script, episode.title, mp3, options);
      const url = upload(mp3, `episodes/${episode.id}.mp3`, account, container);
      const audio = { url, ...result, createdAt: new Date().toISOString() };
      writeFileSync(audioPath(episode.id), `${JSON.stringify(audio, null, 2)}\n`);
      console.log(`${episode.id}: ${result.durationSeconds} s, uploaded`);
    } catch (e) {
      // One broken episode must not block the others.
      console.error(`${episode.id}: ${(e as Error).message}`);
      failed.push(episode.id);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }

  if (failed.length) process.exit(1);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main().catch((e) => { console.error((e as Error).message); process.exit(1); });
}
