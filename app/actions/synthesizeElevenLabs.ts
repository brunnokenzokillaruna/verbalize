'use server';

import type { SupportedLanguage } from '@/types';
import {
  listSpeakersInOrder,
  resolveSpeakerGenders,
  speakerKeyForLine,
  stripSpeakerPrefix,
} from '@/lib/speakerGender';
import type { DialogueSpeakerVoice } from '@/lib/dialogueVoiceAvatars';
import type { CharacterAlignment } from '@/lib/dialogueNarration';
import { findCharacterVoiceById, getCharacterVoice } from '@/lib/characterVoices';
import { ELEVENLABS_MODEL_ID, LEARNER_VOICE_SETTINGS } from '@/lib/elevenLabsModel';
import { buildAudioCacheId } from '@/lib/audioCache';
import {
  ELEVENLABS_DIALOGUE_VOICES,
  assignDialogueVoices,
  seededRandom,
  type ElevenLabsDialogueVoice,
} from '@/lib/dialogueVoices';
import {
  isElevenLabsBlockedError,
  isElevenLabsInCooldown,
  markElevenLabsUnavailable,
} from '@/lib/elevenLabsCooldown';
import { getCachedAudio, saveAudioCache } from '@/services/firestore';

/* ------------------------------------------------------------------ */
/*  ElevenLabs Text-to-Speech — dialogue synthesis with cache          */
/*                                                                     */
/*  Uses the ElevenLabs REST API directly (no SDK import needed on     */
/*  the server-action edge). Returns base64 MP3 strings identical in   */
/*  shape to the Google TTS action so the client hook can swap freely. */
/* ------------------------------------------------------------------ */

const ELEVENLABS_API_URL = 'https://api.elevenlabs.io/v1/text-to-speech';
/** Per line. Past this, the dialogue falls back to the Google voices. */
const REQUEST_TIMEOUT_MS = 15_000;

/* ── Voice configuration ─────────────────────────────────────────────
   6 female + 6 male voices per language (lib/dialogueVoices.ts), plus the
   fixed voices of the recurring characters (lib/characterVoices.ts). The
   text of a dialogue decides its voices, so saved audio is always reused. */

type ElevenLabsVoice = ElevenLabsDialogueVoice;

export type ElevenLabsDialogueResult = {
  chunks: string[];
  alignments: Array<CharacterAlignment | null>;
  speakerVoices: DialogueSpeakerVoice[];
};

/** Default voice for single phrases. */
const SINGLE_SPEAKER_VOICE: Record<SupportedLanguage, ElevenLabsVoice> = {
  fr: ELEVENLABS_DIALOGUE_VOICES.fr.female[0]!,
  en: ELEVENLABS_DIALOGUE_VOICES.en.female[0]!,
};

const LANG_CODES: Record<SupportedLanguage, string> = {
  fr: 'fr',
  en: 'en',
};

/* ── In-memory audio cache ───────────────────────────────────────────
   Key = deterministic hash of (text + voiceId + language).
   Survives across requests within the same server process, so
   replaying the same dialogue never burns extra ElevenLabs credits.
   On Vercel serverless, each cold start gets a fresh cache — but
   within a warm function the cache persists across invocations.       */

const audioCache = new Map<string, string>();
const alignedAudioCache = new Map<
  string,
  { audioBase64: string; alignment: CharacterAlignment | null }
>();

function cacheKey(text: string, voiceId: string, lang: string): string {
  // Include model + speed so switching TTS settings does not reuse stale audio.
  // We lowercase + trim to normalise minor whitespace differences.
  return `${ELEVENLABS_MODEL_ID}:spd${LEARNER_VOICE_SETTINGS.speed}:${lang}:${voiceId}:${text.trim().toLowerCase()}`;
}

/* ── Core TTS call ───────────────────────────────────────────────────*/

async function persistElevenLabsLine(
  sourceKey: string,
  language: SupportedLanguage,
  audioBase64: string,
  alignment?: CharacterAlignment | null,
): Promise<void> {
  const id = buildAudioCacheId('elevenlabs', ELEVENLABS_MODEL_ID, language, sourceKey);
  await saveAudioCache(id, {
    provider: 'elevenlabs',
    model: ELEVENLABS_MODEL_ID,
    language,
    sourceKey,
    chunks: [audioBase64],
    mimeType: 'audio/mpeg',
    monolithic: false,
    alignment: alignment ? JSON.stringify(alignment) : undefined,
  });
}

async function readPersistedElevenLabsLine(
  sourceKey: string,
  language: SupportedLanguage,
): Promise<{ audioBase64: string; alignment: CharacterAlignment | null } | null> {
  const id = buildAudioCacheId('elevenlabs', ELEVENLABS_MODEL_ID, language, sourceKey);
  const doc = await getCachedAudio(id);
  const chunk = doc?.chunks?.[0];
  if (!chunk?.length) return null;
  return { audioBase64: chunk, alignment: doc?.alignment ? JSON.parse(doc.alignment) : null };
}

async function callElevenLabs(
  text: string,
  voiceId: string,
  language: SupportedLanguage,
  apiKey: string,
): Promise<string | null> {
  const key = cacheKey(text, voiceId, LANG_CODES[language]);

  // 1️⃣ Memory hit
  const cached = audioCache.get(key);
  if (cached) {
    console.log(
      `⚡ [ElevenLabs Server Cache] Cache HIT! Reusing base64 audio for text: "${text.substring(0, 40)}..." (0 credits consumed from ElevenLabs)`
    );
    return cached;
  }

  // 2️⃣ Firestore hit
  const persisted = await readPersistedElevenLabsLine(key, language);
  if (persisted) {
    audioCache.set(key, persisted.audioBase64);
    console.log(
      `⚡ [ElevenLabs Firestore Cache] HIT for: "${text.substring(0, 40)}..."`,
    );
    return persisted.audioBase64;
  }

  // 3️⃣ API miss
  try {
    console.log(
      `🎙️ [ElevenLabs Server Cache] Cache MISS! Requesting premium audio from ElevenLabs API for: "${text.substring(0, 40)}..."`
    );
    const res = await fetch(`${ELEVENLABS_API_URL}/${voiceId}`, {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
        'Accept': 'audio/mpeg',
      },
      body: JSON.stringify({
        text,
        model_id: ELEVENLABS_MODEL_ID,
        language_code: LANG_CODES[language],
        voice_settings: LEARNER_VOICE_SETTINGS,
      }),
    });

    if (!res.ok) {
      const err = await res.text().catch(() => '');
      console.error('[ElevenLabs Server Cache] API error:', res.status, err);
      return null;
    }

    const buffer = await res.arrayBuffer();
    const base64 = Buffer.from(buffer).toString('base64');

    audioCache.set(key, base64);
    await persistElevenLabsLine(key, language, base64);
    console.log(
      `💾 [ElevenLabs Server Cache] SUCCESS: Generated & cached audio under key: "${key}" (Saved for future replays!)`
    );

    return base64;
  } catch (err) {
    console.error('[ElevenLabs Server Cache] Fetch Error:', err);
    return null;
  }
}

async function callElevenLabsWithTimestamps(
  text: string,
  voiceId: string,
  language: SupportedLanguage,
  apiKey: string,
): Promise<{ audioBase64: string; alignment: CharacterAlignment | null } | null> {
  const key = cacheKey(text, voiceId, LANG_CODES[language]);
  const cached = alignedAudioCache.get(key);
  if (cached) return cached;

  const persisted = await readPersistedElevenLabsLine(key, language);
  if (persisted) {
    const result = persisted;
    alignedAudioCache.set(key, result);
    audioCache.set(key, persisted.audioBase64);
    console.log(
      `⚡ [ElevenLabs Firestore Cache] HIT (timestamps path) for: "${text.substring(0, 40)}..."`,
    );
    return result;
  }

  if (isElevenLabsInCooldown()) return null;

  try {
    const res = await fetch(
      `${ELEVENLABS_API_URL}/${voiceId}/with-timestamps`,
      {
        method: 'POST',
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        headers: {
          'xi-api-key': apiKey,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          text,
          model_id: ELEVENLABS_MODEL_ID,
          language_code: LANG_CODES[language],
          voice_settings: LEARNER_VOICE_SETTINGS,
        }),
      },
    );

    if (!res.ok) {
      const err = await res.text().catch(() => '');
      console.error('[ElevenLabs timestamps] API error:', res.status, err);
      if (isElevenLabsBlockedError(res.status, err)) markElevenLabsUnavailable('blocked');
      return null;
    }

    const data = (await res.json()) as {
      audio_base64?: string;
      alignment?: CharacterAlignment | null;
      normalized_alignment?: CharacterAlignment | null;
    };
    if (!data.audio_base64) return null;

    const result = {
      audioBase64: data.audio_base64,
      alignment: data.alignment ?? data.normalized_alignment ?? null,
    };
    alignedAudioCache.set(key, result);
    audioCache.set(key, result.audioBase64);
    // Awaited: the server may stop right after the answer, and a lost write is paid for again.
    await persistElevenLabsLine(key, language, result.audioBase64, result.alignment);
    return result;
  } catch (err) {
    console.error('[ElevenLabs timestamps] Fetch error:', err);
    if ((err as { name?: string })?.name === 'TimeoutError') markElevenLabsUnavailable('timeout');
    return null;
  }
}

/* ── Public API ──────────────────────────────────────────────────────*/

/**
 * Synthesises each dialogue line with ElevenLabs voices matched to
 * speaker gender (name/role), not line index.
 *
 * Returns an array of base64 MP3 strings in the same order as the
 * input lines.  Cached results are returned instantly without burning
 * any ElevenLabs credits.
 */
async function synthesizeDialogueElevenLabsResult(
  lines: string[],
  language: SupportedLanguage,
): Promise<ElevenLabsDialogueResult> {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    console.warn('[ElevenLabs] ELEVENLABS_API_KEY not set — skipping.');
    return { chunks: [], alignments: [], speakerVoices: [] };
  }

  const nonEmpty = lines.filter((l) => l.trim().length > 0);
  const speakers = listSpeakersInOrder(nonEmpty);
  const genders = resolveSpeakerGenders(nonEmpty);
  const voices = assignDialogueVoices(
    genders,
    ELEVENLABS_DIALOGUE_VOICES[language],
    (voice) => voice.name,
    [],
    seededRandom(`${language}|${nonEmpty.join('\n')}`),
  );
  // Recurring characters keep their own voice in every lesson.
  for (const speaker of voices.keys()) {
    const own = getCharacterVoice(language, speaker);
    if (own) voices.set(speaker, own);
  }
  const voiceBySpeaker = new Map<string, string>();

  // Free accounts have a limit of 2 concurrent requests.
  // We process sequentially to avoid the HTTP 429 "Too many concurrent requests" error.
  const results: Array<{
    audioBase64: string;
    alignment: CharacterAlignment | null;
  }> = [];
  for (let i = 0; i < nonEmpty.length; i++) {
    const line = nonEmpty[i]!;
    const speaker = speakerKeyForLine(line, i, speakers);
    const gender = genders.get(speaker) ?? (i % 2 === 0 ? 'female' : 'male');
    const voice =
      voices.get(speaker) ?? ELEVENLABS_DIALOGUE_VOICES[language][gender][0]!;
    voiceBySpeaker.set(speaker, voice.name);
    let audio = await callElevenLabsWithTimestamps(
      stripSpeakerPrefix(line),
      voice.id,
      language,
      apiKey,
    );
    // One retry — male voice / transient 429s often recover on the next call.
    // Pointless in cooldown: out of credits, key refused or API too slow.
    if (!audio && !isElevenLabsInCooldown()) {
      console.warn(
        `[ElevenLabs] Line ${i + 1}/${nonEmpty.length} failed (${voice.name}/${gender}) — retrying once`,
      );
      audio = await callElevenLabsWithTimestamps(
        stripSpeakerPrefix(line),
        voice.id,
        language,
        apiKey,
      );
    }
    // Never return a partial line list — the player would skip speakers and
    // desync highlights. Stop here so the remaining lines don't spend credits.
    if (!audio) {
      console.warn(
        `[ElevenLabs] Dialogue dropped at line ${i + 1}/${nonEmpty.length} — returning empty for fallback`,
      );
      return { chunks: [], alignments: [], speakerVoices: [] };
    }
    results.push(audio);
  }

  return {
    chunks: results.map((result) => result.audioBase64),
    alignments: results.map((result) => result.alignment),
    speakerVoices: [...voiceBySpeaker].map(([speaker, voiceName]) => ({ speaker, voiceName })),
  };
}

export async function synthesizeDialogueElevenLabs(
  lines: string[],
  language: SupportedLanguage,
): Promise<string[]> {
  return (await synthesizeDialogueElevenLabsResult(lines, language)).chunks;
}

export async function synthesizeDialogueElevenLabsWithVoices(
  lines: string[],
  language: SupportedLanguage,
): Promise<ElevenLabsDialogueResult> {
  return synthesizeDialogueElevenLabsResult(lines, language);
}

/**
 * Synthesises a single piece of text with ElevenLabs.
 * Picks a default voice for the language.  Cached.
 */
export async function synthesizeSpeechElevenLabs(
  text: string,
  language: SupportedLanguage,
): Promise<string | null> {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) return null;

  const voice = SINGLE_SPEAKER_VOICE[language];
  return callElevenLabs(text, voice.id, language, apiKey);
}

/** One line of a recurring character, for texts without a recording. Cached. */
export async function synthesizeCharacterLine(
  text: string,
  language: SupportedLanguage,
  voiceId: string,
): Promise<string | null> {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const voice = findCharacterVoiceById(voiceId);
  if (!apiKey || !voice || text.length > 600) return null;
  return (await callElevenLabsWithTimestamps(text, voice.id, language, apiKey))?.audioBase64 ?? null;
}

/**
 * Returns the current cache size — useful for debugging / monitoring.
 */
export async function getElevenLabsCacheStats(): Promise<{ entries: number }> {
  return { entries: audioCache.size };
}
