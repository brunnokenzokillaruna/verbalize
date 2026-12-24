'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, FastForward, Flame, Lock } from 'lucide-react';
import { LanguageButton, LevelPicker, PASSPORT_CONTROLS_CSS } from '@/components/dashboard/PassportControls';
import { GuillocheRosette, PunchedNumber, passportNumber } from '@/components/dashboard/PassportPrint';
import { POSTAGE_STAMP_CSS, PostageStamp } from '@/components/dashboard/PostageStamp';
import { TucaScene, useTucaLines } from '@/components/dashboard/TucaScene';
import { PASSPORT_COVERS } from '@/components/dashboard/passportCovers';
import { PASSPORT_CSS } from '@/components/dashboard/passportCss';
import { JUST_STAMPED_KEY, OPEN_STOPS_KEY, STAMP_STYLES } from '@/components/dashboard/lessonStampConfig';
import {
  STOP_STATUS_LABEL,
  StopList,
  StopStamp,
  buildPassportStops,
  stopInk,
  themeHasStops,
  type StopKind,
} from '@/components/dashboard/PassportStops';
import { getCheckpointPopoverCopy } from '@/lib/curriculum/checkpointPresentation';
import { getTopicStage } from '@/lib/curriculum/lessonTopic';
import { getPassportScene } from '@/lib/passportScenes';
import type { LessonDefinition, LessonTag, ProficiencyLevel, SupportedLanguage } from '@/types';
import { buildPassportThemes, type PassportTheme } from '@/lib/curriculum/passportThemes';

export { PASSPORT_COVERS };

const pad2 = (n: number) => String(n).padStart(2, '0');

/** localStorage key: the day the streak flame last lit up. */
const FLAME_LIT_KEY = 'verbalize_flame_lit_on';

function mrzText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '<');
}

function mrzLine(value: string, length = 40): string {
  return mrzText(value).padEnd(length, '<').slice(0, length);
}

type PassportSpreadProps = {
  language: SupportedLanguage;
  langName: string;
  firstName: string;
  /** Seeds the number printed on the passport. */
  holderId: string;
  allLessons: LessonDefinition[];
  frontierIndex: number;
  /** Lessons added behind the current one: open, optional, not stamped yet. */
  catchUp: ReadonlySet<string>;
  songsDone?: readonly string[];
  currentStreak: number;
  /** Lessons completed across all languages. */
  totalLessonsCompleted: number;
  switchingLang: boolean;
  onOpenSkipModal: () => void;
  onOpenLanguageSheet: () => void;
};

export function PassportSpread({
  language,
  langName,
  firstName,
  holderId,
  allLessons,
  frontierIndex,
  catchUp,
  songsDone,
  currentStreak,
  totalLessonsCompleted,
  switchingLang,
  onOpenSkipModal,
  onOpenLanguageSheet,
}: PassportSpreadProps) {
  const router = useRouter();
  const themes = useMemo(() => buildPassportThemes(allLessons), [allLessons]);
  const frontierThemeIdx = useMemo(() => {
    const idx = themes.findIndex(
      (t) => frontierIndex >= t.startIndex && frontierIndex < t.startIndex + t.lessons.length,
    );
    return idx === -1 ? 0 : idx;
  }, [themes, frontierIndex]);

  /** Each theme is one opening of the passport, followed by its optional stops when it has any. */
  const pages = useMemo(
    () =>
      themes.flatMap((t, themeIdx) => [
        { themeIdx, stops: false },
        ...(themeHasStops(t) ? [{ themeIdx, stops: true }] : []),
      ]),
    [themes],
  );
  const pageOfTheme = useCallback(
    (themeIdx: number) => Math.max(0, pages.findIndex((p) => p.themeIdx === themeIdx)),
    [pages],
  );
  const frontierPageIdx = pageOfTheme(frontierThemeIdx);

  const [pageIdx, setPageIdx] = useState(() => {
    const themeIdx = takesToStopsOf(themes);
    const stopsPage = pages.findIndex((p) => p.stops && p.themeIdx === themeIdx);
    return stopsPage === -1 ? frontierPageIdx : stopsPage;
  });
  const [selectedStop, setSelectedStop] = useState<StopKind>('music');
  const [flipDir, setFlipDir] = useState<'next' | 'prev' | null>(null);
  /** HTML of both pages right before a page turn, painted on the turning leaf. */
  const [snap, setSnap] = useState<{ left: string; right: string } | null>(null);
  const spreadRef = useRef<HTMLDivElement>(null);
  const leafNewFaceRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const lessonRef = useRef<HTMLElement>(null);
  /** The lesson is opening: the button answers at once, before the next page arrives. */
  const [opening, setOpening] = useState(false);
  /** Lesson the learner just finished: its stamp slams onto the page once. */
  const [justStampedId, setJustStampedId] = useState<string | null>(null);
  /** The streak flame lights up on the first visit of the day. */
  const [igniteFlame, setIgniteFlame] = useState(false);

  useEffect(() => {
    let clearTimer = 0;
    try {
      sessionStorage.removeItem(OPEN_STOPS_KEY);
      const id = sessionStorage.getItem(JUST_STAMPED_KEY);
      if (id) {
        sessionStorage.removeItem(JUST_STAMPED_KEY);
        setJustStampedId(id);
        clearTimer = window.setTimeout(() => setJustStampedId(null), 3200);
      }
    } catch {
      // Storage blocked: no animation, the stamp is still drawn.
    }
    return () => window.clearTimeout(clearTimer);
  }, []);

  useEffect(() => {
    if (currentStreak <= 0) return;
    const today = new Date().toLocaleDateString('en-CA');
    try {
      if (localStorage.getItem(FLAME_LIT_KEY) === today) return;
      localStorage.setItem(FLAME_LIT_KEY, today);
    } catch {
      return;
    }
    setIgniteFlame(true);
    // Once is enough: turning the page must not light it again.
    const timer = window.setTimeout(() => setIgniteFlame(false), 1600);
    return () => window.clearTimeout(timer);
  }, [currentStreak]);

  // Follow the learner when their frontier moves (lesson finished/skipped, language switched).
  const followedRef = useRef(`${language}-${frontierPageIdx}`);
  useEffect(() => {
    const frontier = `${language}-${frontierPageIdx}`;
    if (followedRef.current === frontier) return;
    followedRef.current = frontier;
    setPageIdx(frontierPageIdx);
    setSelectedId(null);
    setFlipDir(null);
    setSnap(null);
  }, [frontierPageIdx, language]);

  const page = pages[Math.min(pageIdx, pages.length - 1)];
  const theme = themes[page?.themeIdx ?? 0];
  const onStops = page?.stops ?? false;
  const userLevel = (allLessons[frontierIndex]?.level ?? 'A1') as ProficiencyLevel;
  /** Lessons per CEFR level and how many of them are done. */
  const levelStats = useMemo(() => {
    const stats = new Map<ProficiencyLevel, { total: number; done: number }>();
    allLessons.forEach((lesson, i) => {
      const entry = stats.get(lesson.level) ?? { total: 0, done: 0 };
      entry.total += 1;
      if (i < frontierIndex && !catchUp.has(lesson.id)) entry.done += 1;
      stats.set(lesson.level, entry);
    });
    return stats;
  }, [allLessons, frontierIndex, catchUp]);

  const goTo = useCallback(
    (next: number) => {
      if (next < 0 || next >= pages.length || next === pageIdx) return;
      setSnap(capturePages(spreadRef.current));
      setFlipDir(next > pageIdx ? 'next' : 'prev');
      setPageIdx(next);
      setSelectedId(null);
      setSelectedStop('music');
    },
    [pageIdx, pages.length],
  );

  // The leaf's other face shows the page that is arriving: copy it once it is rendered.
  useLayoutEffect(() => {
    if (!snap || !flipDir || !leafNewFaceRef.current) return;
    const pages = capturePages(spreadRef.current);
    leafNewFaceRef.current.innerHTML = flipDir === 'next' ? pages.left : pages.right;
  }, [snap, flipDir, pageIdx]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.key === 'ArrowRight') goTo(pageIdx + 1);
      if (e.key === 'ArrowLeft') goTo(pageIdx - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goTo, pageIdx]);

  const frontierLesson = allLessons[frontierIndex];
  const tuca = useTucaLines({
    firstName,
    currentStreak,
    totalLessonsCompleted,
    nextLessonTitle: frontierLesson?.uiTitle,
    lessonsDone: frontierIndex - catchUp.size,
    lessonsTotal: allLessons.length,
    celebrating: justStampedId !== null,
  });

  if (!theme) {
    return (
      <div
        className="mx-4 mt-6 flex flex-col items-center gap-3 rounded-3xl py-16 text-center"
        style={{ backgroundColor: 'var(--color-surface)', border: '2px dashed var(--color-border)' }}
      >
        <Lock size={28} style={{ color: 'var(--color-text-muted)' }} />
        <p className="font-display text-lg font-bold text-text-primary">
          Idioma {langName} não possui lições
        </p>
      </div>
    );
  }

  const cover = PASSPORT_COVERS[language];
  const themeEnd = theme.startIndex + theme.lessons.length;
  const isStamped = (lesson: LessonDefinition, globalIdx: number) =>
    globalIdx < frontierIndex && !catchUp.has(lesson.id);
  const stampsDone = theme.lessons.filter((l, i) => isStamped(l, theme.startIndex + i)).length;
  const stops = buildPassportStops(theme, frontierIndex >= themeEnd, songsDone);
  const stop = stops.find((s) => s.kind === selectedStop)!;
  const stopsDone = stops.filter((s) => s.status === 'done').length;
  const lessonsDone = frontierIndex - catchUp.size;
  const defaultSelected =
    frontierIndex >= theme.startIndex && frontierIndex < themeEnd
      ? allLessons[frontierIndex]!
      : theme.lessons[0]!;
  const selected = theme.lessons.find((l) => l.id === selectedId) ?? defaultSelected;
  const selectedGlobalIdx = theme.startIndex + theme.lessons.indexOf(selected);
  const selectedLocalIdx = theme.lessons.indexOf(selected);
  const isNew = catchUp.has(selected.id);
  const isCompleted = isStamped(selected, selectedGlobalIdx);
  const isCurrent = selectedGlobalIdx === frontierIndex;
  const isLocked = selectedGlobalIdx > frontierIndex;
  const isCheckpoint = selected.tag === 'REVIEW';
  const checkpointCopy = isCheckpoint ? getCheckpointPopoverCopy(selected) : null;
  const [focusMain, focusSub] = selected.grammarFocus.split(' — ');
  // Kind (Diálogo, Revisão…) is already shown above the title, so the copy
  // here is just the lesson's own title and description.
  const selectedTitle = selected.uiTitle ?? focusMain;
  const selectedSubtitle = checkpointCopy ? checkpointCopy.subtitle : selected.uiTitle ? selected.grammarFocus : focusSub || theme.name;
  const topicStage = !isCheckpoint ? getTopicStage(selected, allLessons) : null;
  const selectedTag = (selected.tag ?? 'GRAM') as LessonTag;

  const startLabel = isLocked
    ? 'Bloqueada'
    : isCheckpoint
      ? isCompleted
        ? 'Treinar de novo'
        : checkpointCopy!.startLabel
      : isCompleted
        ? 'Revisar lição'
        : 'Começar lição';

  const statusLabel = isCompleted ? 'Carimbada' : isNew ? 'Nova e opcional' : null;

  function startSelected() {
    if (isLocked || opening) return;
    setOpening(true);
    router.push(isCurrent ? '/lesson' : `/lesson?id=${selected.id}`);
  }

  /** Opens the first theme that still has a new optional lesson, with it selected. */
  function goToNextNewLesson() {
    const target = themes.findIndex((t) => t.lessons.some((l) => catchUp.has(l.id)));
    const lesson = themes[target]?.lessons.find((l) => catchUp.has(l.id));
    if (!lesson) return;
    goTo(pageOfTheme(target));
    setSelectedId(lesson.id);
  }

  function selectLesson(lesson: LessonDefinition) {
    setSelectedId(lesson.id);
    // On short screens the lesson's page can be scrolled out of view.
    lessonRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  const viewLevel = theme.levels[theme.levels.length - 1]!;
  const mrz1 = `P<${cover.code}VERBALIZE<<${mrzText(firstName || 'VIAJANTE')}`;
  const mrz2 = `T${pad2(theme.number)}<${userLevel}<${pad2(stampsDone)}<${String(lessonsDone).padStart(3, '0')}<${language.toUpperCase()}`;
  const number = passportNumber(holderId, language);
  const flipClass = flipDir === 'next' ? 'pp-flip-next' : flipDir === 'prev' ? 'pp-flip-prev' : 'pp-open';
  const coverVars = {
    '--pp-cover': cover.cover,
    '--pp-cover-deep': cover.coverDeep,
  } as CSSProperties;

  return (
    <section className="pp-shell" style={coverVars}>
      <div className={`pp-book ${opening ? 'is-opening' : ''}`}>
        <div ref={spreadRef} key={`${language}-${pageIdx}`} className={`pp-spread ${flipClass}`}>
          {flipDir && snap && (
            // Open-passport page turn. Like a real booklet:
            // next → the old right page lifts and lands on the left showing the new left page;
            // prev → the old left page lifts and lands on the right showing the new right page.
            // Going forward, the left page updates at once, so the leaf lands on exactly
            // what is already there. Going back, the right page keeps the old stamps
            // until the leaf covers it.
            <>
              {flipDir === 'prev' && (
                <div className="pp-under" aria-hidden="true" inert dangerouslySetInnerHTML={{ __html: snap.right }} />
              )}
              <div
                className={`pp-leaf pp-leaf-${flipDir}`}
                aria-hidden="true"
                inert
                onAnimationEnd={(e) => {
                  if (e.target === e.currentTarget) setSnap(null);
                }}
              >
                {flipDir === 'next' ? (
                  <>
                    <div className="pp-leaf-face pp-leaf-front" dangerouslySetInnerHTML={{ __html: snap.right }} />
                    <div ref={leafNewFaceRef} className="pp-leaf-face pp-leaf-back" />
                  </>
                ) : (
                  <>
                    <div ref={leafNewFaceRef} className="pp-leaf-face pp-leaf-front" />
                    <div className="pp-leaf-face pp-leaf-back" dangerouslySetInnerHTML={{ __html: snap.left }} />
                  </>
                )}
              </div>
            </>
          )}

          {/* ── Left page: the scene, the holder's data and the lesson ─── */}
          <div className="pp-page pp-left">
            <TucaScene {...tuca} scene={getPassportScene(language, theme.name)} />

            <div className="pp-controls">
              <LevelPicker
                viewLevel={viewLevel}
                userLevel={userLevel}
                stats={levelStats}
                disabled={switchingLang}
                onPick={(level) => {
                  const first = themes.findIndex((t) => t.levels[0] === level);
                  goTo(pageOfTheme(first === -1 ? themes.findIndex((t) => t.levels.includes(level)) : first));
                }}
              />
              <LanguageButton
                language={language}
                langName={langName}
                disabled={switchingLang}
                onClick={onOpenLanguageSheet}
              />
              <p className="pp-streak">
                <Flame
                  size={18}
                  aria-hidden="true"
                  className={igniteFlame ? 'animate-flame-ignite' : ''}
                  style={{ animationDelay: '500ms' }}
                />
                {currentStreak} {currentStreak === 1 ? 'dia' : 'dias'}
                <span className="sr-only"> de sequência</span>
              </p>
            </div>

            <dl className="pp-data">
              <div>
                <dt>Titular</dt>
                <dd>{firstName || 'Viajante'}</dd>
              </div>
              <div>
                <dt>Lições feitas</dt>
                <dd>
                  {lessonsDone} <span className="pp-dim">de {allLessons.length}</span>
                </dd>
              </div>
              <div>
                <dt>Passaporte nº</dt>
                <dd>{number}</dd>
              </div>
            </dl>

            <section ref={lessonRef} className="pp-lesson" aria-label={onStops ? 'Parada selecionada' : 'Lição selecionada'}>
              <div key={onStops ? stop.kind : selected.id} className="pp-lesson-text" aria-live="polite">
                {onStops ? (
                  <div className="flex items-start gap-4">
                    <StopStamp stop={stop} size={64} />
                    <div className="min-w-0 flex-1">
                      <p className="pp-kind" style={{ color: stopInk(stop) }}>
                        {stop.label}, {STOP_STATUS_LABEL[stop.status].toLowerCase()}
                        {stop.time ? `, ${stop.time}` : ''}
                      </p>
                      <h2 className="pp-lesson-title" lang={stop.titleLang}>
                        {stop.title}
                      </h2>
                      <p className="pp-lesson-sub">
                        {stop.status === 'locked' ? 'Conclua as lições do tema para abrir esta parada.' : stop.detail}
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="pp-kind">
                      {STAMP_STYLES[selectedTag].label}, lição {selectedLocalIdx + 1} de {theme.lessons.length}
                      {statusLabel && <span className="pp-status">{statusLabel}</span>}
                      {topicStage && <span className="pp-status">{topicStage.label}</span>}
                    </p>
                    <h2 className="pp-lesson-title">{selectedTitle}</h2>
                    <p className="pp-lesson-sub">
                      {isLocked ? 'Conclua as lições anteriores para liberar este selo.' : selectedSubtitle}
                    </p>
                  </>
                )}
              </div>

              <div className="pp-actions">
                {onStops ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        if (!stop.href || opening) return;
                        setOpening(true);
                        router.push(stop.href);
                      }}
                      disabled={!stop.href || stop.status === 'locked' || switchingLang}
                      className="pp-cta"
                    >
                      {opening ? 'Abrindo…' : stop.status === 'locked' ? 'Bloqueada' : (stop.cta ?? 'Em breve')}
                    </button>
                    {pageIdx < pages.length - 1 && (
                      <button type="button" onClick={() => goTo(pageIdx + 1)} className="pp-ghost-btn">
                        Próximo tema
                        <ChevronRight size={16} strokeWidth={2.5} aria-hidden="true" />
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={startSelected}
                      disabled={isLocked || switchingLang}
                      className="pp-cta"
                    >
                      {opening ? 'Abrindo…' : startLabel}
                    </button>
                    {isCurrent && (
                      <button
                        type="button"
                        onClick={onOpenSkipModal}
                        disabled={switchingLang || opening}
                        title="Pular esta lição"
                        className="pp-ghost-btn"
                      >
                        <FastForward size={16} strokeWidth={2.4} aria-hidden="true" />
                        Pular
                      </button>
                    )}
                  </>
                )}
              </div>
            </section>

            <div className="pp-mrz" aria-hidden="true">
              <div>{mrzLine(mrz1)}</div>
              <div>{mrzLine(mrz2)}</div>
            </div>
          </div>

          {/* ── Right page: the theme and its six stamps ───────────────── */}
          <section className="pp-page pp-right" aria-labelledby="pp-theme-title">
            <GuillocheRosette className="pp-rosette" />
            <header className="pp-theme-head">
              <button
                type="button"
                onClick={() => goTo(pageIdx - 1)}
                disabled={pageIdx === 0}
                aria-label="Página anterior"
                className="pp-nav-btn"
              >
                <ChevronLeft size={22} strokeWidth={2.4} aria-hidden="true" />
              </button>
              <div className="min-w-0 flex-1">
                <p className="pp-theme-no">
                  {onStops ? `${theme.name}, ${stopsDone} de ${stops.length} selos` : `Tema ${theme.number}, ${stampsDone} de ${theme.lessons.length} selos`}
                </p>
                <h1 id="pp-theme-title" className="pp-theme-title">
                  {onStops ? 'Música, podcast e vídeo' : theme.name}
                </h1>
              </div>
              <button
                type="button"
                onClick={() => goTo(pageIdx + 1)}
                disabled={pageIdx >= pages.length - 1}
                aria-label="Próxima página"
                className="pp-nav-btn"
              >
                <ChevronRight size={22} strokeWidth={2.4} aria-hidden="true" />
              </button>
            </header>

            {onStops ? (
              <StopList stops={stops} selected={stop.kind} onSelect={setSelectedStop} />
            ) : (
              <ol className="pp-grid" aria-label="Lições do tema">
                {theme.lessons.map((lesson, localIdx) => {
                  const globalIdx = theme.startIndex + localIdx;
                  const done = isStamped(lesson, globalIdx);
                  const isNewLesson = catchUp.has(lesson.id);
                  const current = globalIdx === frontierIndex;
                  const locked = globalIdx > frontierIndex;
                  const tag = (lesson.tag ?? 'GRAM') as LessonTag;
                  const tagLabel = STAMP_STYLES[tag].label;
                  const isSelected = lesson.id === selected.id;
                  return (
                    <li key={lesson.id} style={{ '--i': localIdx } as CSSProperties}>
                      <button
                        id={`lesson-node-${lesson.id}`}
                        type="button"
                        onClick={() => selectLesson(lesson)}
                        aria-pressed={isSelected}
                        aria-label={`Lição ${localIdx + 1}, ${tagLabel}: ${lesson.uiTitle ?? tagLabel}${locked ? ' (bloqueada)' : done ? ' (concluída)' : isNewLesson ? ' (nova, opcional)' : current ? ' (próxima)' : ''}`}
                        className="pp-slot"
                      >
                        <PostageStamp
                          tag={tag}
                          status={done ? 'completed' : isNewLesson ? 'new' : current ? 'current' : 'locked'}
                          lessonNumber={localIdx + 1}
                          seed={lesson.id}
                          selected={isSelected}
                          justStamped={done && lesson.id === justStampedId}
                        />
                        <span className="pp-slot-title">{lesson.uiTitle ?? lesson.grammarFocus}</span>
                        <span className={`pp-slot-kind ${current || isNewLesson ? 'is-next' : ''}`}>
                          {current ? 'Próxima' : isNewLesson ? 'Nova' : tagLabel}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            )}

            <footer className="pp-foot">
              <PunchedNumber value={number} className="pp-punched" />
              {pageIdx !== frontierPageIdx ? (
                <button type="button" onClick={() => goTo(frontierPageIdx)} className="pp-link">
                  Voltar ao tema atual
                </button>
              ) : catchUp.size > 0 ? (
                <button type="button" onClick={goToNextNewLesson} className="pp-link">
                  {catchUp.size === 1 ? 'Ver 1 lição nova' : `Ver ${catchUp.size} lições novas`}
                </button>
              ) : null}
              <span className="pp-page-no">
                {pageIdx + 1} <span className="pp-dim">de {pages.length}</span>
              </span>
            </footer>
          </section>
        </div>
      </div>

      <style>{PASSPORT_CSS + PASSPORT_CONTROLS_CSS + POSTAGE_STAMP_CSS}</style>
    </section>
  );
}

/**
 * The theme whose stops page opens first: the learner just finished its last
 * lesson, or is coming back from one of its stops.
 */
function takesToStopsOf(themes: PassportTheme[]): number {
  try {
    const openId = sessionStorage.getItem(OPEN_STOPS_KEY);
    const stampedId = sessionStorage.getItem(JUST_STAMPED_KEY);
    return themes.findIndex(
      (t) => t.lessons.some((l) => l.id === openId) || t.lessons.at(-1)?.id === stampedId,
    );
  } catch {
    return -1;
  }
}

/**
 * Copies both pages of the spread as HTML, for the page-turn leaf. Ids get a
 * suffix, and so do the references to them, so the copies never clash.
 */
function capturePages(spread: HTMLElement | null): { left: string; right: string } {
  const html = (selector: string) =>
    (spread?.querySelector(`:scope > ${selector}`)?.outerHTML ?? '')
      .replace(/\sid="([^"]*)"/g, ' id="$1-copia"')
      .replace(/url\((["']?|&quot;)#([^)"'&]*)\1\)/g, 'url(#$2-copia)');
  return { left: html('.pp-left'), right: html('.pp-right') };
}
