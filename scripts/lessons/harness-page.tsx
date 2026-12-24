'use client';

/**
 * Opens any prepared lesson without signing in, for scripts/lessons/walk.cjs.
 * Copied to app/zz-harness/page.tsx while testing; that folder is ignored by git.
 */
import { useEffect, useMemo, useState } from 'react';
import { LessonDesk } from '@/components/lesson/LessonDesk';
import { ScriptedLesson } from '@/components/lesson/scripted/ScriptedLesson';
import { getLessonById } from '@/lib/curriculum';
import { getThemeName } from '@/lib/curriculum/passportThemes';
import { getSeedLessonScript } from '@/lib/lessonScripts';
import type { LessonScript, ScriptItemSignal } from '@/lib/lessonScripts/schema';
import { getPassportScene } from '@/lib/passportScenes';
import { useLessonStore } from '@/store/lessonStore';

declare global {
  interface Window {
    __script?: LessonScript;
    __stage?: () => number;
  }
}

const SILENT = {
  isPlaying: false,
  isLoading: false,
  failed: false,
  lineIndex: -1,
  play: () => {},
  stop: () => {},
};
const nothing = () => {};

export default function HarnessPage() {
  const [id, setId] = useState<string | null>(null);
  const [signals, setSignals] = useState<ScriptItemSignal[]>([]);
  // One object for the whole visit: a new one on each render would cut the audio.
  const script = useMemo(() => (id ? getSeedLessonScript(id) : null), [id]);
  const loaded = useMemo(
    () => script && { script, version: 1, status: 'testing' as const, canReport: true },
    [script],
  );

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    document.documentElement.classList.toggle('dark', query.has('dark'));
    useLessonStore.getState().setScriptStage(-1);
    setId(query.get('id'));
  }, []);

  useEffect(() => {
    if (!script) return;
    window.__script = script;
    window.__stage = () => useLessonStore.getState().scriptStage;
  }, [script]);

  if (!loaded) return null;
  const theme = getLessonById(loaded.script.lessonId)?.theme ?? '';
  return (
    <LessonDesk language={loaded.script.language}>
      <ScriptedLesson
        loaded={loaded}
        title={loaded.script.lessonId}
        scene={getPassportScene(loaded.script.language, getThemeName(theme))}
        audio={SILENT}
        onExit={nothing}
        onAskTutor={nothing}
        onFinish={setSignals}
      />
      <output id="signals" hidden>
        {signals.length > 0 && JSON.stringify(signals)}
      </output>
    </LessonDesk>
  );
}
