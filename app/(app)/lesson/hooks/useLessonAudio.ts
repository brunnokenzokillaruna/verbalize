import { devLog } from '@/lib/devLog';
import { useState, useRef, useEffect } from 'react';
import { synthesizeDialogueGemini } from '@/app/actions/synthesizeGeminiTts';
import { synthesizeDialogueWithVoices } from '@/app/actions/synthesizeSpeech';
import { synthesizeDialogueElevenLabsWithVoices } from '@/app/actions/synthesizeElevenLabs';
import { getPlaybackRateForLevel } from '@/lib/immersion';
import {
  buildEstimatedNarrationTimeline,
  findEstimatedNarratedRange,
  findNarratedRangeFromAlignment,
  type CharacterAlignment,
  type NarratedTextRange,
  type TimedNarratedRange,
} from '@/lib/dialogueNarration';
import type { DialogueSpeakerVoice } from '@/lib/dialogueVoiceAvatars';
import { getCharacterVoice } from '@/lib/characterVoices';
import { fetchRecordedLine } from '@/lib/recordedLines';
import { parseSpeakerName, stripSpeakerPrefix } from '@/lib/speakerGender';
import { getRecentDialogueVoices, rememberDialogueVoices } from '@/lib/recentDialogueVoices';
import { trackVoiceElement } from '@/hooks/useSoundEffects';
import type { SupportedLanguage, HookResult, LessonDefinition } from '@/types';

type FetchedDialogueAudio = {
  chunks: string[];
  alignments: Array<CharacterAlignment | null>;
};

/**
 * Manages dialogue audio playback for the lesson hook screen.
 *
 * Provider priority:
 *   0. Recordings shipped with the app (prepared lessons)
 *   1. ElevenLabs (if ELEVENLABS_API_KEY is set server-side)
 *   2. Google Cloud TTS (Chirp 3: HD) — when ElevenLabs is out of free
 *      credits or fails for any other reason; France / Québec accents
 *   3. Gemini TTS — multi-speaker, 1 API call (last resort)
 *
 * ElevenLabs voices are fixed by the text of the dialogue. The other providers
 * draw them at random, skipping the voices of the previous lessons.
 *
 * Caching strategy (two layers — zero wasted credits on replay):
 *   • Server-side: in-memory Maps in synthesizeElevenLabs.ts /
 *     synthesizeGeminiTts.ts. Survives across requests within the same
 *     server process / warm Vercel function.
 *   • Client-side: `cachedAudioRef` below — once audio is fetched for
 *     the current dialogue, pressing "play" again never hits the server.
 */
export function useLessonAudio(
  phase: string,
  lesson: LessonDefinition | null,
  hook: HookResult | null | undefined,
) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playingLineIdx, setPlayingLineIdx] = useState(-1);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  /** The last attempt to play the dialogue found no audio (every provider failed). */
  const [audioFailed, setAudioFailed] = useState(false);
  const [speakerVoices, setSpeakerVoices] = useState<DialogueSpeakerVoice[]>([]);
  const [narratedRange, setNarratedRange] = useState<NarratedTextRange | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cachedAudioRef = useRef<FetchedDialogueAudio | null>(null);
  const audioMimeRef = useRef<'audio/mpeg' | 'audio/wav'>('audio/mpeg');
  const monolithicAudioRef = useRef(false);
  const lastHookRef = useRef<HookResult | null | undefined>(null);
  const playSessionRef = useRef(0);
  const fetchPromiseRef = useRef<Promise<FetchedDialogueAudio> | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const estimatedTimelineRef = useRef<TimedNarratedRange[]>([]);

  function stopAudio() {
    playSessionRef.current++; // invalidate any in-flight callbacks
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current = null;
    }
    setIsPlaying(false);
    setPlayingLineIdx(-1);
    setNarratedRange(null);
    estimatedTimelineRef.current = [];
  }

  function startAudio(
    result: FetchedDialogueAudio,
    lines: string[],
    rate = getPlaybackRateForLevel(),
    fromLine = 0,
  ) {
    stopAudio(); // increments playSessionRef.current
    const { chunks, alignments } = result;
    if (chunks.length === 0) return;
    const session = playSessionRef.current;
    setIsPlaying(true);

    const audio = new Audio();
    audioRef.current = audio;
    trackVoiceElement(audio);

    function updateNarration(chunkIndex: number) {
      if (session !== playSessionRef.current) return;

      const exact = monolithicAudioRef.current
        ? null
        : findNarratedRangeFromAlignment(
            alignments[chunkIndex],
            audio.currentTime,
            chunkIndex,
          );
      const range =
        exact ??
        findEstimatedNarratedRange(
          estimatedTimelineRef.current,
          audio.currentTime,
        );

      setNarratedRange((current) => {
        if (
          current?.lineIndex === range?.lineIndex &&
          current?.start === range?.start &&
          current?.end === range?.end
        ) {
          return current;
        }
        return range;
      });
      if (monolithicAudioRef.current && range) {
        setPlayingLineIdx((current) =>
          current === range.lineIndex ? current : range.lineIndex,
        );
      }

      animationFrameRef.current = requestAnimationFrame(() =>
        updateNarration(chunkIndex),
      );
    }

    function playIndex(i: number) {
      if (session !== playSessionRef.current) return;
      if (i >= chunks.length) {
        setIsPlaying(false);
        setPlayingLineIdx(-1);
        setNarratedRange(null);
        return;
      }

      if (!monolithicAudioRef.current) setPlayingLineIdx(i);
      audio.onloadedmetadata = () => {
        estimatedTimelineRef.current = buildEstimatedNarrationTimeline(
          monolithicAudioRef.current ? lines : [lines[i] ?? ''],
          audio.duration,
        ).map((range) =>
          monolithicAudioRef.current
            ? range
            : { ...range, lineIndex: i },
        );
      };
      audio.onended = () => {
        if (animationFrameRef.current !== null) {
          cancelAnimationFrame(animationFrameRef.current);
          animationFrameRef.current = null;
        }
        setNarratedRange(null);
        setTimeout(() => playIndex(i + 1), 300);
      };
      audio.onerror = () => {
        if (session === playSessionRef.current) {
          setIsPlaying(false);
          setPlayingLineIdx(-1);
          setNarratedRange(null);
        }
      };
      audio.src = `data:${audioMimeRef.current};base64,${chunks[i]}`;
      audio.playbackRate = rate;
      audio
        .play()
        .then(() => updateNarration(i))
        .catch(() => {
          if (session === playSessionRef.current) {
            setIsPlaying(false);
            setPlayingLineIdx(-1);
            setNarratedRange(null);
          }
        });
    }

    // One audio file for the whole dialogue can only start from the beginning.
    playIndex(monolithicAudioRef.current ? 0 : fromLine);
  }

  /**
   * Fetches dialogue audio — ElevenLabs → Google Cloud TTS → Gemini TTS.
   * Results are cached client-side in `cachedAudioRef` so replays are instant.
   */
  async function fetchDialogueAudio(
    lines: string[],
    language: SupportedLanguage,
  ): Promise<FetchedDialogueAudio> {
    const expectedLines = lines.filter((l) => l.trim().length > 0).length;
    const avoidVoices = getRecentDialogueVoices();
    const applyVoices = (voices: DialogueSpeakerVoice[]) => {
      setSpeakerVoices(voices);
      rememberDialogueVoices(voices.map((v) => v.voiceName));
    };

    // 0️⃣ Prepared lessons ship with their recordings
    const readRecording = async (line: string) => {
      const voice = getCharacterVoice(language, parseSpeakerName(line) ?? undefined);
      return voice && fetchRecordedLine(voice, stripSpeakerPrefix(line));
    };
    // The first line tells whether this dialogue was recorded, before asking for the rest.
    const first = lines[0] ? await readRecording(lines[0]) : null;
    if (first) {
      const rest = await Promise.all(lines.slice(1).map(readRecording));
      if (rest.every((chunk) => chunk !== null)) {
        audioMimeRef.current = 'audio/mpeg';
        monolithicAudioRef.current = false;
        return { chunks: [first, ...rest], alignments: [] };
      }
    }

    // 1️⃣ ElevenLabs
    try {
      const elevenLabsResult = await synthesizeDialogueElevenLabsWithVoices(lines, language);
      if (elevenLabsResult.chunks.length === expectedLines) {
        audioMimeRef.current = 'audio/mpeg';
        monolithicAudioRef.current = false;
        applyVoices(elevenLabsResult.speakerVoices);
        devLog('%c🎙️ [Audio Provider] SUCCESS: ElevenLabs ✓', 'color: #10b981; font-weight: bold;');
        return {
          chunks: elevenLabsResult.chunks,
          alignments: elevenLabsResult.alignments,
        };
      }
    } catch (err) {
      console.warn('[useLessonAudio] ElevenLabs failed, trying Google Cloud TTS:', err);
    }

    // 2️⃣ Google Cloud TTS — native French (France / Québec) and English voices
    try {
      const googleResult = await synthesizeDialogueWithVoices(
        lines,
        language,
        avoidVoices,
        hook?.dialogueLocale,
      );
      if (googleResult.chunks.length === expectedLines) {
        audioMimeRef.current = 'audio/mpeg';
        monolithicAudioRef.current = false;
        applyVoices(googleResult.speakerVoices);
        devLog('%c🎙️ [Audio Provider] FALLBACK: Google Cloud TTS (Chirp 3: HD) ✓', 'color: #059669; font-weight: bold;');
        return { chunks: googleResult.chunks, alignments: [] };
      }
      if (googleResult.chunks.length > 0) {
        console.warn(
          `[useLessonAudio] Google Cloud TTS incomplete (${googleResult.chunks.length}/${expectedLines} lines), trying Gemini TTS`,
        );
      }
    } catch (err) {
      console.warn('[useLessonAudio] Google Cloud TTS failed, trying Gemini TTS:', err);
    }

    // 3️⃣ Last resort — Gemini TTS (1 multi-speaker call, one audio file)
    try {
      const geminiResult = await synthesizeDialogueGemini(lines, language, avoidVoices);
      if (geminiResult && geminiResult.chunks.length > 0) {
        audioMimeRef.current = geminiResult.mimeType;
        monolithicAudioRef.current = geminiResult.monolithic;
        applyVoices(geminiResult.speakerVoices);
        devLog('%c🎙️ [Audio Provider] FALLBACK: Gemini TTS ✓', 'color: #d97706; font-weight: bold;');
        return { chunks: geminiResult.chunks, alignments: [] };
      }
    } catch (err) {
      console.warn('[useLessonAudio] Gemini TTS failed:', err);
    }

    console.warn('[useLessonAudio] No TTS provider returned the full dialogue');
    return { chunks: [], alignments: [] };
  }

  function getDialogueLines(): string[] {
    if (!hook) return [];
    return hook.dialogue.split('\n').filter((l) => l.trim().length > 0);
  }

  // Clear client cache and reset when dialogue source changes
  const dialogueKey = hook?.dialogue ?? '';
  if (dialogueKey !== lastHookRef.current?.dialogue) {
    if (hook) {
      cachedAudioRef.current = null;
      fetchPromiseRef.current = null;
      audioMimeRef.current = 'audio/mpeg';
      monolithicAudioRef.current = false;
      setSpeakerVoices([]);
      lastHookRef.current = hook;
      stopAudio();
    }
  }

  // Background Prefetching Effect
  useEffect(() => {
    const lines = getDialogueLines();
    if (lines.length === 0 || !lesson) return;
    const language = lesson.language;

    if (!fetchPromiseRef.current && !cachedAudioRef.current) {
      devLog(`[Audio Prefetch] 🚀 Iniciar prefetch de áudio em background para o diálogo...`);
      setIsLoadingAudio(true);
      fetchPromiseRef.current = fetchDialogueAudio(lines, language)
        .then((result) => {
          cachedAudioRef.current = result;
          setIsLoadingAudio(false);
          devLog(`[Audio Prefetch] ✅ Prefetch concluído e cacheado no cliente.`);
          return result;
        })
        .catch((err) => {
          console.error('[Audio Prefetch] Erro no prefetch de áudio:', err);
          setIsLoadingAudio(false);
          return { chunks: [], alignments: [] };
        });
    }
  }, [hook, lesson, phase]);

  function handleAudioButton() {
    if (isPlaying) { stopAudio(); return; }
    if (!lesson) return;
    const lines = getDialogueLines();
    if (lines.length === 0) return;

    if (cachedAudioRef.current) {
      devLog(
        '%c⚡ [Audio Cache] Client Cache Hit! Replaying current dialogue audio instantly without server requests (0 credits used)',
        'color: #0284c7; font-weight: bold; background-color: #f0f9ff; padding: 4px 8px; border-radius: 4px; border: 1px solid #bae6fd;'
      );
      startAudio(cachedAudioRef.current, lines);
      return;
    }

    if (fetchPromiseRef.current) {
      devLog(`[Audio Play] Aguardando prefetch em andamento finalizar...`);
      setIsLoadingAudio(true);
      fetchPromiseRef.current.then((result) => {
        setIsLoadingAudio(false);
        if (result.chunks.length > 0) {
          startAudio(result, lines);
        }
      });
    }
  }

  /** Plays the dialogue, from the start or from a line. Tries the providers again when they failed before. */
  async function playDialogue({ slow = false, fromLine = 0 } = {}) {
    if (!lesson) return;
    const lines = getDialogueLines();
    if (lines.length === 0) return;
    stopAudio();
    const session = playSessionRef.current;

    let result = cachedAudioRef.current ?? (await waitForAudio(fetchPromiseRef.current));
    if (!result?.chunks.length) {
      fetchPromiseRef.current = fetchDialogueAudio(lines, lesson.language);
      result = await waitForAudio(fetchPromiseRef.current);
    }
    if (session !== playSessionRef.current) return;
    setAudioFailed(!result?.chunks.length);
    if (!result?.chunks.length) return;
    cachedAudioRef.current = result;
    startAudio(result, lines, getPlaybackRateForLevel() * (slow ? 0.75 : 1), fromLine);
  }

  async function waitForAudio(pending: Promise<FetchedDialogueAudio> | null) {
    if (!pending) return null;
    setIsLoadingAudio(true);
    try {
      return await pending;
    } finally {
      setIsLoadingAudio(false);
    }
  }

  // Auto-play when entering the hook phase
  useEffect(() => {
    if (phase !== 'hook') {
      stopAudio();
      return;
    }
    if (!hook || !lesson) return;

    const lines = getDialogueLines();
    if (cachedAudioRef.current) {
      devLog(`[Audio Auto-Play] Cache hit! Tocando diálogo instantaneamente.`);
      startAudio(cachedAudioRef.current, lines);
    } else if (fetchPromiseRef.current) {
      devLog(`[Audio Auto-Play] Aguardando prefetch em andamento para auto-play...`);
      setIsLoadingAudio(true);
      fetchPromiseRef.current.then((result) => {
        setIsLoadingAudio(false);
        if (result.chunks.length > 0) {
          startAudio(result, lines);
        }
      });
    }

    return () => { stopAudio(); };
  }, [phase, hook, lesson]);

  return {
    isPlaying,
    playingLineIdx,
    narratedRange,
    isLoadingAudio,
    speakerVoices,
    handleAudioButton,
    playDialogue,
    audioFailed,
    stopAudio,
  };
}
