'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeftRight, Check, ChevronDown, ChevronLeft, ChevronRight, FastForward, Flame, Lock, Zap } from 'lucide-react';
import { ALL_LEVELS, TAG_LABELS } from '@/components/dashboard/constants';
import { LessonStamp } from '@/components/dashboard/LessonStamp';
import { PASSPORT_COVERS } from '@/components/dashboard/passportCovers';
import {
  JUST_STAMPED_KEY,
  OPEN_STOPS_KEY,
  STAMP_VARIANTS,
  stampVariantIndex,
} from '@/components/dashboard/lessonStampConfig';
import {
  STOP_STATUS_LABEL,
  StopList,
  StopStamp,
  buildPassportStops,
  stopInk,
  themeHasStops,
  type StopKind,
} from '@/components/dashboard/PassportStops';
import { CountUp } from '@/components/ui/CountUp';
import { getCheckpointPopoverCopy } from '@/lib/curriculum/checkpointPresentation';
import { getTopicStage } from '@/lib/curriculum/lessonTopic';
import type { LessonDefinition, LessonTag, ProficiencyLevel, SupportedLanguage } from '@/types';
import { buildPassportThemes, type PassportTheme } from '@/lib/curriculum/passportThemes';

export { PASSPORT_COVERS };

const pad2 = (n: number) => String(n).padStart(2, '0');

/** localStorage key: the day the streak flame last lit up. */
const FLAME_LIT_KEY = 'verbalize_flame_lit_on';

const LEVEL_NAMES: Record<ProficiencyLevel, string> = {
  A1: 'Iniciante',
  A2: 'Básico',
  B1: 'Intermediário',
  B2: 'Intermediário avançado',
  C1: 'Avançado',
  C2: 'Proficiente',
};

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
  countryCode: string;
  firstName: string;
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
  countryCode,
  firstName,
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
  const lessonCardRef = useRef<HTMLDivElement>(null);
  const [levelMenuOpen, setLevelMenuOpen] = useState(false);
  const levelPickerRef = useRef<HTMLDivElement>(null);
  const levelButtonRef = useRef<HTMLButtonElement>(null);
  /** Narrow screens show one page of the open passport at a time: 0 = left, 1 = right. */
  const [mobilePage, setMobilePage] = useState(0);
  const mobilePageRef = useRef(0);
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
        clearTimer = window.setTimeout(() => setJustStampedId(null), 2000);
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

  // Close the level menu on outside click / Escape.
  useEffect(() => {
    if (!levelMenuOpen) return;
    const onPointer = (e: PointerEvent) => {
      if (!levelPickerRef.current?.contains(e.target as Node)) setLevelMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLevelMenuOpen(false);
        levelButtonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [levelMenuOpen]);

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

  /** True while the spread shows one page at a time (it scrolls sideways). */
  const isPaged = () => {
    const el = spreadRef.current;
    return !!el && el.scrollWidth > el.clientWidth + 4;
  };

  const showPage = useCallback((page: number, smooth = true) => {
    const el = spreadRef.current;
    if (!el) return;
    mobilePageRef.current = page;
    setMobilePage(page);
    el.scrollTo({ left: page * el.clientWidth, behavior: smooth ? 'smooth' : 'auto' });
  }, []);

  // Turning to another theme remounts the spread: stay on the page the learner was on.
  useLayoutEffect(() => {
    const el = spreadRef.current;
    if (el && mobilePageRef.current > 0) el.scrollLeft = mobilePageRef.current * el.clientWidth;
  }, [pageIdx, language]);

  function onSpreadScroll() {
    const el = spreadRef.current;
    if (!el || el.clientWidth === 0) return;
    const page = Math.round(el.scrollLeft / el.clientWidth);
    if (page !== mobilePageRef.current) {
      mobilePageRef.current = page;
      setMobilePage(page);
    }
  }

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
      if (levelMenuOpen) return;
      if (e.key === 'ArrowRight') goTo(pageIdx + 1);
      if (e.key === 'ArrowLeft') goTo(pageIdx - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goTo, pageIdx, levelMenuOpen]);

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
  const selectedInk = STAMP_VARIANTS[stampVariantIndex(selectedTag)].color;

  const startLabel = isLocked
    ? 'Bloqueada'
    : isCheckpoint
      ? isCompleted
        ? 'Treinar de novo'
        : checkpointCopy!.startLabel
      : isCompleted
        ? 'Revisar lição'
        : 'Começar lição';

  const statusLabel = isCompleted ? 'Carimbada' : isNew ? 'Nova e opcional' : isCurrent ? 'Próxima parada' : 'Bloqueada';
  const statusColor = isCompleted || isNew ? selectedInk : isCurrent ? 'var(--color-gold-dark)' : 'var(--pp-ink-faint)';

  function startSelected() {
    if (isLocked) return;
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
    // One page at a time: the lesson details live on the left page, so turn back to it.
    if (isPaged()) showPage(0);
  }

  const levelLabel = theme.levels.join('/');
  const viewLevel = theme.levels[theme.levels.length - 1]!;
  const completionPct = allLessons.length > 0 ? Math.round((lessonsDone / allLessons.length) * 100) : 0;
  const mrz1 = `P<${cover.code}VERBALIZE<<${mrzText(firstName || 'VIAJANTE')}`;
  const mrz2 = `T${pad2(theme.number)}<${userLevel}<${pad2(stampsDone)}<${String(lessonsDone).padStart(3, '0')}<${language.toUpperCase()}`;
  const flipClass = flipDir === 'next' ? 'pp-flip-next' : flipDir === 'prev' ? 'pp-flip-prev' : 'pp-open';
  const coverVars = {
    '--pp-cover': cover.cover,
    '--pp-cover-deep': cover.coverDeep,
  } as CSSProperties;

  return (
    <section className="pp-shell px-3 pt-3 pb-2 sm:px-4 sm:pt-4 sm:pb-6" style={coverVars}>
      {/* The passport: leather cover framing the paper spread */}
      <div className="pp-book">
        <div
          ref={spreadRef}
          key={`${language}-${pageIdx}`}
          className={`pp-spread ${flipClass}`}
          onScroll={onSpreadScroll}
        >
          {flipDir && snap && (
            // Open-passport page turn (>= 700px). Like a real booklet:
            // next → the old right page lifts and lands on the left showing the new left page;
            // prev → the old left page lifts and lands on the right showing the new right page.
            // Going forward, the left page (lesson info) updates at once, so the leaf
            // lands on exactly what is already there. Going back, the right page keeps
            // the old stamps until the leaf covers it.
            <>
              {flipDir === 'prev' && (
                <div
                  className="pp-under pp-under-right"
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: snap.right }}
                />
              )}
              <div
                className={`pp-leaf pp-leaf-${flipDir}`}
                aria-hidden="true"
                onAnimationEnd={(e) => {
                  if (e.target === e.currentTarget) setSnap(null);
                }}
              >
                {flipDir === 'next' ? (
                  <>
                    <div className="pp-leaf-face pp-leaf-front" dangerouslySetInnerHTML={{ __html: snap.right }} />
                    <div ref={leafNewFaceRef} className="pp-leaf-face pp-leaf-back pp-leaf-left" />
                  </>
                ) : (
                  <>
                    <div ref={leafNewFaceRef} className="pp-leaf-face pp-leaf-front" />
                    <div className="pp-leaf-face pp-leaf-back pp-leaf-left" dangerouslySetInnerHTML={{ __html: snap.left }} />
                  </>
                )}
              </div>
            </>
          )}
          {/* ── Left page · holder ─────────────────────────────────────── */}
          <section className="pp-block pp-area-holder" aria-label="Seus dados">
            <header className="flex items-center justify-between gap-3">
              <p className="pp-eyebrow min-w-0 truncate">Passaporte</p>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenLanguageSheet}
                  disabled={switchingLang}
                  className="pp-chip-btn"
                  aria-label={`Idioma: ${langName}. Trocar idioma`}
                  title="Trocar idioma"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`https://flagcdn.com/w40/${countryCode}.png`}
                    alt=""
                    className="h-3.5 w-auto rounded-[2px]"
                  />
                  <span>{langName}</span>
                  <ArrowLeftRight size={12} strokeWidth={2.6} aria-hidden="true" className="pp-chip-icon" />
                </button>
              </div>
            </header>

            <div className="pp-holder">
              {/* Level seal doubles as the level picker */}
              <div ref={levelPickerRef} className="relative shrink-0">
                <button
                  ref={levelButtonRef}
                  type="button"
                  className="pp-seal-btn"
                  aria-haspopup="menu"
                  aria-expanded={levelMenuOpen}
                  aria-label={`Nível ${viewLevel}. Trocar de nível`}
                  disabled={switchingLang}
                  onClick={() => setLevelMenuOpen((open) => !open)}
                >
                  <span className="pp-seal">
                    <span className="pp-seal-caption">Nível</span>
                    <span className="pp-seal-level">{viewLevel}</span>
                  </span>
                  <span className="pp-seal-ribbon">
                    Trocar
                    <ChevronDown size={12} strokeWidth={3} aria-hidden="true" />
                  </span>
                </button>

                {levelMenuOpen && (
                  <div role="menu" aria-label="Escolher nível" className="pp-level-menu">
                    <p className="pp-level-menu-title">Escolha um nível</p>
                    {ALL_LEVELS.map((level) => {
                      const stat = levelStats.get(level);
                      const isViewing = level === viewLevel;
                      const isUserLevel = level === userLevel;
                      const complete = !!stat && stat.done === stat.total;
                      const status = !stat
                        ? 'Em breve'
                        : complete
                          ? 'Concluído'
                          : stat.done > 0
                            ? `${stat.done} de ${stat.total} lições`
                            : 'Bloqueado';
                      return (
                        <button
                          key={level}
                          type="button"
                          role="menuitemradio"
                          aria-checked={isViewing}
                          disabled={!stat}
                          className={`pp-level-option ${isViewing ? 'is-viewing' : ''}`}
                          onClick={() => {
                            const target = themes.findIndex((t) => t.levels[0] === level);
                            goTo(
                              pageOfTheme(
                                target === -1 ? themes.findIndex((t) => t.levels.includes(level)) : target,
                              ),
                            );
                            setLevelMenuOpen(false);
                            levelButtonRef.current?.focus();
                          }}
                        >
                          <span className="pp-level-code">{level}</span>
                          <span className="min-w-0 flex-1 text-left">
                            <span className="pp-level-name">
                              {LEVEL_NAMES[level]}
                              {isUserLevel && <span className="pp-level-you">Você está aqui</span>}
                            </span>
                            <span className="pp-level-status">
                              {complete ? (
                                <Check size={11} strokeWidth={3} aria-hidden="true" />
                              ) : !stat || stat.done === 0 ? (
                                <Lock size={10} strokeWidth={3} aria-hidden="true" />
                              ) : null}
                              {status}
                            </span>
                          </span>
                          {isViewing && <Check size={16} strokeWidth={3} className="pp-level-check" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="pp-label">Titular</p>
                <p className="pp-holder-name">{firstName || 'Viajante'}</p>
                <dl className="pp-stats">
                  <div>
                    <dt className="pp-label">Lições feitas</dt>
                    <dd className="pp-value flex items-center gap-1">
                      <Zap size={13} aria-hidden="true" style={{ color: 'var(--color-primary)' }} />
                      <CountUp value={totalLessonsCompleted} delay={250} />
                    </dd>
                  </div>
                  <div>
                    <dt className="pp-label">Sequência</dt>
                    <dd className="pp-value flex items-center gap-1">
                      <Flame
                        size={13}
                        aria-hidden="true"
                        className={igniteFlame ? 'animate-flame-ignite' : ''}
                        style={{ color: 'var(--color-vocab)', animationDelay: '500ms' }}
                      />
                      <CountUp value={currentStreak} delay={350} /> {currentStreak === 1 ? 'dia' : 'dias'}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="pp-progress">
              <div className="flex items-baseline justify-between gap-2">
                <p className="pp-label">Progresso no curso</p>
                <p className="pp-progress-pct"><CountUp value={completionPct} suffix="%" delay={300} /></p>
              </div>
              <div
                className="pp-progress-track"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={allLessons.length}
                aria-valuenow={lessonsDone}
                aria-label="Lições concluídas"
              >
                <span className="animate-fill" style={{ width: `${completionPct}%`, animationDelay: '300ms' }} />
              </div>
              <p className="pp-progress-text">
                <strong>{lessonsDone}</strong> de {allLessons.length} lições concluídas
              </p>
              {catchUp.size > 0 && (
                <button type="button" className="pp-link mt-1 text-left" onClick={goToNextNewLesson}>
                  {catchUp.size === 1 ? 'Ver 1 lição nova para você' : `Ver ${catchUp.size} lições novas para você`}
                </button>
              )}
            </div>
          </section>

          {/* ── Left page · selected stop ──────────────────────────────── */}
          {onStops ? (
          <section className="pp-block pp-area-lesson scroll-mt-20" aria-label="Parada selecionada" aria-live="polite">
            <div className="pp-rule">
              <span>
                Parada {stops.indexOf(stop) + 1} de {stops.length}
              </span>
            </div>
            <div className="mt-4 flex items-start gap-3.5">
              <StopStamp stop={stop} size={60} />
              <div className="min-w-0 flex-1">
                <p className="pp-kicker" style={{ color: stopInk(stop) }}>
                  {stop.label}
                </p>
                <h2 lang={stop.titleLang} className="pp-lesson-title">
                  {stop.title}
                </h2>
                <p className="pp-lesson-sub">{stop.detail}</p>
              </div>
            </div>
            <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
              <span className="pp-chip" style={{ color: stopInk(stop), borderColor: 'currentColor' }}>
                {stop.status === 'locked' && <Lock size={11} strokeWidth={2.6} aria-hidden="true" />}
                {STOP_STATUS_LABEL[stop.status]}
              </span>
              {stop.time && <span className="pp-chip">{stop.time}</span>}
            </div>
            <div className="pp-actions">
              <button
                type="button"
                onClick={() => stop.href && router.push(stop.href)}
                disabled={!stop.href || stop.status === 'locked' || switchingLang}
                className="pp-cta"
              >
                {stop.status === 'locked' ? 'Bloqueada' : (stop.cta ?? 'Em breve')}
              </button>
              {pageIdx < pages.length - 1 && (
                <button type="button" onClick={() => goTo(pageIdx + 1)} className="pp-ghost-btn">
                  Próximo tema
                  <ChevronRight size={15} strokeWidth={2.5} aria-hidden="true" />
                </button>
              )}
            </div>
          </section>
          ) : (
          <section
            ref={lessonCardRef}
            className="pp-block pp-area-lesson scroll-mt-20"
            aria-label="Lição selecionada"
            aria-live="polite"
          >
            <div className="pp-rule">
              <span>
                Lição {selectedLocalIdx + 1} de {theme.lessons.length}
              </span>
            </div>

            <div className="mt-4 flex items-start gap-3.5">
              <div
                className="shrink-0"
                style={{
                  width: 60,
                  height: 60,
                  // Not stamped yet: faded preview of the stamp this lesson earns.
                  opacity: isCompleted ? 1 : 0.3,
                  filter: isCompleted ? undefined : 'grayscale(1)',
                }}
              >
                <LessonStamp
                  tag={selectedTag}
                  status="completed"
                  size={60}
                  lessonNumber={selectedLocalIdx + 1}
                  seed={selected.id}
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="pp-kicker" style={{ color: isLocked ? 'var(--pp-ink-faint)' : selectedInk }}>
                  {TAG_LABELS[selectedTag] ?? 'Gramática'}
                </p>
                <h2 className="pp-lesson-title">{selectedTitle}</h2>
                <p className="pp-lesson-sub">{selectedSubtitle}</p>
              </div>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
              <span className="pp-chip" style={{ color: statusColor, borderColor: 'currentColor' }}>
                {isLocked ? (
                  <Lock size={11} strokeWidth={2.6} aria-hidden="true" />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: 'currentColor' }} />
                )}
                {statusLabel}
              </span>
              <span className="pp-chip">{selected.level}</span>
              {topicStage && <span className="pp-chip">{topicStage.label}</span>}
            </div>

            {isLocked && (
              <p className="pp-hint mt-3">Conclua as lições anteriores para liberar este carimbo.</p>
            )}

            <div className="pp-actions">
              <button
                type="button"
                onClick={startSelected}
                disabled={isLocked || switchingLang}
                className="pp-cta"
              >
                {startLabel}
              </button>
              {isCurrent && (
                <button
                  type="button"
                  onClick={onOpenSkipModal}
                  disabled={switchingLang}
                  title="Pular esta lição"
                  className="pp-ghost-btn"
                >
                  <FastForward size={15} strokeWidth={2.5} aria-hidden="true" />
                  Pular
                </button>
              )}
            </div>
          </section>
          )}

          <footer className="pp-block pp-area-mrz" aria-hidden="true">
            <div className="pp-mrz">
              <div>{mrzLine(mrz1)}</div>
              <div>{mrzLine(mrz2)}</div>
            </div>
          </footer>

          {/* ── Right page · theme + 6 stamps ──────────────────────────── */}
          <section className="pp-block pp-area-theme" aria-labelledby="pp-theme-title">
            <header className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="pp-eyebrow">
                  Tema {pad2(theme.number)} · {onStops ? theme.name : levelLabel}
                </p>
                <h1 id="pp-theme-title" className="pp-theme-title">
                  {onStops ? 'Música, podcast e vídeo' : theme.name}
                </h1>
              </div>
              <div className="shrink-0 text-right">
                <p className="pp-label">{onStops ? 'Selos' : 'Carimbos'}</p>
                <p className="pp-theme-count">
                  {onStops ? stopsDone : stampsDone}
                  <span className="pp-dim">/{onStops ? stops.length : theme.lessons.length}</span>
                </p>
              </div>
            </header>

            {onStops ? (
              <StopList
                stops={stops}
                selected={stop.kind}
                onSelect={(kind) => {
                  setSelectedStop(kind);
                  if (isPaged()) showPage(0);
                }}
              />
            ) : (
              <>
            <div className="pp-meter" aria-hidden="true">
              {theme.lessons.map((lesson, i) => (
                <span
                  key={lesson.id}
                  className={isStamped(lesson, theme.startIndex + i) ? 'is-done' : theme.startIndex + i === frontierIndex ? 'is-current' : ''}
                />
              ))}
            </div>

            <ol className="pp-grid" aria-label="Lições do tema">
              {theme.lessons.map((lesson, localIdx) => {
                const globalIdx = theme.startIndex + localIdx;
                const done = isStamped(lesson, globalIdx);
                const isNewLesson = catchUp.has(lesson.id);
                const current = globalIdx === frontierIndex;
                const locked = globalIdx > frontierIndex;
                const tag = (lesson.tag ?? 'GRAM') as LessonTag;
                const ink = STAMP_VARIANTS[stampVariantIndex(tag)].color;
                const isSelected = lesson.id === selected.id;
                const tagLabel = TAG_LABELS[tag] ?? 'Gramática';
                return (
                  <li key={lesson.id} className="flex">
                    <button
                      id={`lesson-node-${lesson.id}`}
                      type="button"
                      onClick={() => selectLesson(lesson)}
                      aria-pressed={isSelected}
                      aria-label={`Lição ${localIdx + 1}: ${lesson.uiTitle ?? tagLabel}${locked ? ' (bloqueada)' : done ? ' (concluída)' : isNewLesson ? ' (nova, opcional)' : current ? ' (próxima)' : ''}`}
                      className={`pp-slot group ${isSelected ? 'is-selected' : ''}`}
                    >
                      <span
                        className={`inline-flex rounded-full transition-transform duration-150 group-hover:scale-[1.04] group-active:scale-95 ${
                          done && lesson.id === justStampedId ? 'animate-stamp-slam vz-stamp-ink' : ''
                        }`}
                        style={done && lesson.id === justStampedId ? { animationDelay: '450ms', color: ink } : undefined}
                      >
                        <LessonStamp
                          tag={tag}
                          status={done ? 'completed' : isNewLesson ? 'new' : current ? 'current' : 'locked'}
                          size={80}
                          lessonNumber={localIdx + 1}
                          seed={lesson.id}
                        />
                      </span>
                      <span
                        className="pp-slot-tag"
                        style={{ color: locked ? 'var(--pp-ink-faint)' : current ? 'var(--color-gold-dark)' : ink }}
                      >
                        {isNewLesson ? `Nova · ${tagLabel}` : tagLabel}
                      </span>
                      <span className="pp-slot-title">
                        {lesson.uiTitle ?? lesson.grammarFocus}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
              </>
            )}

            <footer className="pp-pager">
              <button
                type="button"
                onClick={() => goTo(pageIdx - 1)}
                disabled={pageIdx === 0}
                aria-label="Página anterior"
                className="pp-nav-btn"
              >
                <ChevronLeft size={18} strokeWidth={2.6} aria-hidden="true" />
              </button>
              <div className="flex min-w-0 flex-col items-center gap-1">
                <span className="pp-page-no">
                  Página {pageIdx + 1} de {pages.length}
                </span>
                {pageIdx !== frontierPageIdx && (
                  <button type="button" onClick={() => goTo(frontierPageIdx)} className="pp-link">
                    Voltar ao tema atual
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => goTo(pageIdx + 1)}
                disabled={pageIdx >= pages.length - 1}
                aria-label="Próxima página"
                className="pp-nav-btn"
              >
                <ChevronRight size={18} strokeWidth={2.6} aria-hidden="true" />
              </button>
            </footer>
          </section>
        </div>
      </div>

      {/* Narrow screens: one page at a time, swipe or tap to turn. */}
      <nav className="pp-pages" aria-label="Páginas do passaporte">
        {[
          onStops
            ? { label: 'Sua parada', detail: stop.title }
            : { label: 'Sua lição', detail: selectedTitle },
          onStops
            ? { label: 'Paradas', detail: `${stopsDone}/${stops.length} · Tema ${pad2(theme.number)}` }
            : { label: 'Carimbos', detail: `${stampsDone}/${theme.lessons.length} · Tema ${pad2(theme.number)}` },
        ].map((page, i) => (
          <button
            key={page.label}
            type="button"
            onClick={() => showPage(i)}
            aria-current={mobilePage === i ? 'page' : undefined}
            className={`pp-page-tab ${mobilePage === i ? 'is-active' : ''}`}
          >
            <span className="min-w-0">
              <span className="pp-page-tab-label">{page.label}</span>
              <span className="pp-page-tab-detail">{page.detail}</span>
            </span>
            {i === 1 && <ChevronRight size={16} strokeWidth={2.6} aria-hidden="true" className="pp-page-tab-arrow" />}
            {i === 0 && <ChevronLeft size={16} strokeWidth={2.6} aria-hidden="true" className="pp-page-tab-arrow" />}
          </button>
        ))}
      </nav>

      <style>{PASSPORT_CSS}</style>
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

/*
 * Layout is driven by the passport's own width (container queries), not the
 * viewport, so it adapts correctly next to the desktop sidebar too:
 *  - narrow (< 700px): one column — holder · lesson details · theme stamps
 *  - wide (≥ 700px): open passport — left page (holder, lesson) | right page (theme)
 */
/**
 * Copies the current left page (holder, lesson, MRZ) and right page (theme) of
 * the spread as HTML, for the page-turn leaf. Ids are dropped to stay unique.
 */
function capturePages(spread: HTMLElement | null): { left: string; right: string } {
  const html = (selector: string) =>
    (spread?.querySelector(`:scope > ${selector}`)?.outerHTML ?? '').replace(/\sid="[^"]*"/g, '');
  return {
    left: ['.pp-area-holder', '.pp-area-lesson', '.pp-area-mrz'].map(html).join(''),
    right: html('.pp-area-theme'),
  };
}

const PASSPORT_CSS = `
.pp-shell {
  container-type: inline-size;
  --pp-paper: var(--color-paper);
  --pp-paper-2: var(--color-paper-2);
  --pp-ink: var(--color-text-primary);
  --pp-ink-soft: var(--color-text-secondary);
  --pp-ink-faint: var(--color-text-muted);
  --pp-line: color-mix(in srgb, var(--color-gold-dark) 16%, transparent);
  --pp-tint: color-mix(in srgb, var(--color-gold-dark) 6%, transparent);
  --pp-guilloche: color-mix(in srgb, var(--color-gold-dark) 7%, transparent);
  --pp-gold: var(--color-gold-dark);
}
.dark .pp-shell {
  --pp-paper: var(--color-surface);
  --pp-paper-2: var(--color-surface);
  --pp-ink: var(--color-text-primary);
  --pp-ink-soft: var(--color-text-secondary);
  --pp-ink-faint: var(--color-text-muted);
  --pp-line: color-mix(in srgb, var(--color-text-primary) 14%, transparent);
  --pp-tint: color-mix(in srgb, var(--color-text-primary) 5%, transparent);
  --pp-guilloche: color-mix(in srgb, var(--color-gold) 6%, transparent);
  --pp-gold: var(--color-gold);
}

/* Header controls: language + profile */
.pp-chip-btn {
  display: inline-flex; align-items: center; gap: 6px; min-height: 36px; padding: 0 10px 0 9px;
  border-radius: 9999px; border: 1.5px solid var(--pp-line); background: color-mix(in srgb, var(--color-light) 35%, transparent); cursor: pointer;
  font-size: 12.5px; font-weight: 700; color: var(--pp-ink); transition: background 150ms, transform 120ms, border-color 150ms;
}
.dark .pp-chip-btn { background: color-mix(in srgb, var(--color-light) 4%, transparent); }
.pp-chip-btn:hover:not(:disabled) { background: var(--pp-tint); border-color: var(--pp-ink-faint); }
.pp-chip-btn:active:not(:disabled) { transform: scale(0.97); }
.pp-chip-btn:disabled { opacity: 0.5; cursor: wait; }
.pp-chip-icon { color: var(--pp-ink-faint); }
.pp-chip-btn:focus-visible { outline: 2px solid var(--color-gold); outline-offset: 2px; }
@container (max-width: 359px) { .pp-chip-btn span { display: none; } }

/* Level picker (the seal) */
.pp-seal-btn {
  position: relative; display: flex; flex-direction: column; align-items: center; border-radius: 9999px;
  background: transparent; cursor: pointer; padding: 0 0 6px; transition: transform 150ms;
}
.pp-seal-btn:hover:not(:disabled) .pp-seal { transform: rotate(-2deg) scale(1.04); box-shadow: inset 0 0 0 4px var(--pp-paper), inset 0 0 0 5px var(--color-gold), 0 6px 14px -6px color-mix(in srgb, var(--color-gold) 55%, transparent); }
.pp-seal-btn:active:not(:disabled) { transform: scale(0.97); }
.pp-seal-btn:focus-visible { outline: 2px solid var(--color-gold); outline-offset: 3px; }
.pp-seal-btn:disabled { cursor: not-allowed; opacity: 0.6; }
.pp-seal-ribbon {
  position: absolute; bottom: 0; left: 50%; transform: translateX(-50%);
  display: inline-flex; align-items: center; gap: 3px; white-space: nowrap;
  padding: 3px 8px 3px 10px; border-radius: 9999px;
  background: var(--pp-cover); color: var(--color-on-cover); box-shadow: 0 2px 0 var(--pp-cover-deep);
  font-size: 10px; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase;
}
.dark .pp-seal-ribbon { background: var(--color-gold); color: var(--color-surface); box-shadow: 0 2px 0 var(--color-gold-dark); }
.pp-seal-btn[aria-expanded="true"] .pp-seal-ribbon svg { transform: rotate(180deg); }
.pp-level-menu {
  position: absolute; z-index: 40; top: calc(100% + 8px); left: 0; width: min(290px, calc(100vw - 3rem));
  padding: 6px; border-radius: 16px; background: var(--color-surface); color: var(--color-text-primary);
  border: 1px solid var(--color-border); box-shadow: 0 18px 40px -12px color-mix(in srgb, var(--color-shadow) 35%, transparent);
  animation: pp-in-open 180ms cubic-bezier(0.16, 1, 0.3, 1) both;
}
.pp-level-menu-title {
  padding: 8px 10px 6px; font-size: 10px; font-weight: 800; letter-spacing: 0.16em; text-transform: uppercase;
  color: var(--color-text-muted);
}
.pp-level-option {
  display: flex; width: 100%; align-items: center; gap: 12px; min-height: 52px; padding: 8px 10px;
  border-radius: 12px; cursor: pointer; background: transparent; transition: background 120ms;
}
.pp-level-option:hover:not(:disabled), .pp-level-option:focus-visible { background: var(--color-surface-raised); outline: none; }
.pp-level-option:disabled { opacity: 0.45; cursor: not-allowed; }
.pp-level-option.is-viewing { background: var(--color-surface-raised); }
.pp-level-code {
  display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; flex-shrink: 0;
  border-radius: 9999px; border: 1.5px solid var(--color-gold); color: var(--color-gold-dark);
  font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 16px; font-weight: 800;
  background: color-mix(in srgb, var(--color-gold) 14%, transparent);
}
.dark .pp-level-code { color: var(--color-gold-light); }
.pp-level-option.is-viewing .pp-level-code { background: var(--pp-cover); border-color: var(--pp-cover); color: var(--color-on-cover); }
.pp-level-name { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 14px; font-weight: 700; line-height: 1.2; }
.pp-level-you {
  padding: 1px 7px; border-radius: 9999px; font-size: 10px; font-weight: 800; letter-spacing: 0.04em;
  background: color-mix(in srgb, var(--color-gold) 18%, transparent); color: var(--color-gold-dark);
}
.dark .pp-level-you { color: var(--color-gold-light); }
.pp-level-status { margin-top: 2px; display: flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 500; color: var(--color-text-muted); }
.pp-level-check { flex-shrink: 0; color: var(--color-success); }

/* Course progress (inside the holder block) */
.pp-progress { margin-top: 1.1rem; }
.pp-progress-pct { font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 1.05rem; font-weight: 700; color: var(--pp-ink); }
.pp-progress-track { margin-top: 6px; height: 8px; border-radius: 9999px; background: var(--pp-line); overflow: hidden; }
.pp-progress-track span { display: block; height: 100%; border-radius: inherit; background: var(--pp-cover); transition: width 700ms cubic-bezier(0.16, 1, 0.3, 1); }
.dark .pp-progress-track span { background: var(--color-gold); }
.pp-progress-text { margin-top: 6px; font-size: 12.5px; color: var(--pp-ink-soft); }
.pp-progress-text strong { color: var(--pp-ink); font-weight: 800; }

/* Book + paper */
.pp-book {
  border-radius: 22px; padding: 8px;
  background: linear-gradient(160deg, var(--pp-cover) 0%, var(--pp-cover-deep) 100%);
  box-shadow: 0 18px 40px -18px color-mix(in srgb, var(--color-shadow) 55%, transparent), 0 4px 0 var(--pp-cover-deep);
}
.pp-spread {
  position: relative; display: grid; border-radius: 15px; overflow: hidden;
  grid-template-columns: minmax(0, 1fr);
  grid-template-areas: "holder" "lesson" "theme" "mrz";
  color: var(--pp-ink);
  background-color: var(--pp-paper);
  background-image:
    repeating-radial-gradient(circle at 115% -5%, transparent 0 13px, var(--pp-guilloche) 13px 14px),
    repeating-radial-gradient(circle at -15% 105%, transparent 0 17px, var(--pp-guilloche) 17px 18px),
    linear-gradient(180deg, var(--pp-paper) 0%, var(--pp-paper-2) 100%);
}
.pp-block { padding: 1.1rem 1.1rem; min-width: 0; }
.pp-area-holder { grid-area: holder; }
.pp-area-theme  { grid-area: theme; }
.pp-area-lesson { grid-area: lesson; display: flex; flex-direction: column; }
.pp-area-mrz    { grid-area: mrz; padding-top: 0; }
/* Narrow: perforated separators between the stacked sections */
.pp-area-theme, .pp-area-lesson { border-top: 1.5px dashed var(--pp-line); }

/* Narrow: the open passport shows one page at a time and turns sideways
   (swipe, or the page tabs under the book). Left page: holder + lesson. Right page: stamps. */
@container (max-width: 699px) {
  .pp-spread {
    grid-template-columns: 100% 100%;
    grid-template-rows: auto 1fr auto;
    grid-template-areas: "holder theme" "lesson theme" "mrz theme";
    overflow-x: auto; overflow-y: hidden;
    scroll-snap-type: x mandatory; overscroll-behavior-x: contain;
    scrollbar-width: none;
  }
  .pp-spread::-webkit-scrollbar { display: none; }
  .pp-area-holder, .pp-area-theme { scroll-snap-align: start; scroll-snap-stop: always; }
  .pp-spread .pp-area-theme { border-top: 0; display: flex; flex-direction: column; }
  .pp-spread .pp-actions { margin-top: auto; padding-top: 1.1rem; }
  .pp-spread .pp-grid { flex: 1; align-content: space-evenly; }
  .pp-spread .pp-pager { margin-top: auto; }
}
/* Short phones: tighten the pages so each one fits above the bottom bar. */
@media (max-height: 760px) {
  @container (max-width: 699px) {
    .pp-spread .pp-block { padding-top: 0.85rem; padding-bottom: 0.85rem; }
    .pp-spread .pp-area-mrz { display: none; }
    .pp-spread .pp-holder { margin-top: 0.6rem; }
    .pp-spread .pp-seal { width: 64px; height: 64px; }
    .pp-spread .pp-seal-level { font-size: 24px; }
    .pp-spread .pp-progress { margin-top: 0.75rem; }
    .pp-spread .pp-progress-text { display: none; }
    .pp-spread .pp-actions { padding-top: 0.85rem; }
    .pp-spread .pp-slot { padding-top: 4px; padding-bottom: 6px; }
  }
  @container (min-width: 340px) and (max-width: 699px) {
    .pp-spread .pp-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
}
.pp-pages { margin-top: 8px; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
@container (min-width: 700px) { .pp-pages { display: none; } }
.pp-page-tab {
  display: flex; align-items: center; gap: 8px; min-height: 48px; padding: 6px 10px 6px 12px; border-radius: 14px;
  border: 1.5px solid var(--color-border); background: color-mix(in srgb, var(--color-surface) 80%, transparent);
  text-align: left; cursor: pointer; transition: background 150ms, border-color 150ms;
}
.pp-page-tab:nth-child(1) { flex-direction: row-reverse; justify-content: flex-end; }
.pp-page-tab > .min-w-0 { flex: 1; display: flex; flex-direction: column; }
.pp-page-tab-label { font-size: 10px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: var(--pp-ink-faint); }
.pp-page-tab-detail { font-size: 13px; font-weight: 700; color: var(--pp-ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pp-page-tab-arrow { flex-shrink: 0; color: var(--pp-ink-faint); }
.pp-page-tab.is-active { border-color: var(--pp-cover); background: var(--color-surface); box-shadow: 0 2px 0 var(--pp-cover); }
.pp-page-tab.is-active .pp-page-tab-label { color: var(--pp-cover); }
.dark .pp-page-tab.is-active { border-color: var(--color-gold); box-shadow: 0 2px 0 var(--color-gold); }
.dark .pp-page-tab.is-active .pp-page-tab-label { color: var(--color-gold); }
.pp-page-tab:focus-visible { outline: 2px solid var(--color-gold); outline-offset: 2px; }

@container (min-width: 420px) {
  .pp-block { padding: 1.35rem 1.4rem; }
  .pp-area-mrz { padding-top: 0; }
}
@container (min-width: 700px) {
  .pp-book { padding: 10px; }
  .pp-spread {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    grid-template-rows: auto 1fr auto;
    grid-template-areas: "holder theme" "lesson theme" "mrz theme";
    min-height: 520px;
  }
  .pp-spread::after {
    /* Spine: fold shadow on both sides of the centre line */
    content: ''; position: absolute; top: 0; bottom: 0; left: 50%; width: 56px; transform: translateX(-50%);
    pointer-events: none;
    background: linear-gradient(90deg, transparent 0%, color-mix(in srgb, var(--color-shadow) 10%, transparent) 46%, color-mix(in srgb, var(--color-shadow) 22%, transparent) 50%, color-mix(in srgb, var(--color-shadow) 10%, transparent) 54%, transparent 100%);
  }
  .pp-area-theme { border-top: 0; padding-left: 1.9rem; display: flex; flex-direction: column; }
  .pp-area-holder, .pp-area-lesson, .pp-area-mrz { padding-right: 1.9rem; }
  .pp-area-lesson { border-top: 0; padding-top: 0; }
}

/* Typography */
.pp-eyebrow, .pp-label, .pp-page-no, .pp-rule span {
  font-size: 10px; font-weight: 800; letter-spacing: 0.16em; text-transform: uppercase; color: var(--pp-ink-faint);
}
.pp-kicker { font-size: 11px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; }
.pp-value { font-size: 14px; font-weight: 700; color: var(--pp-ink); margin-top: 2px; white-space: nowrap; }
.pp-dim { color: var(--pp-ink-faint); font-weight: 600; }
.pp-holder-name {
  font-family: var(--font-display, 'Fraunces', Georgia, serif);
  font-size: 1.25rem; font-weight: 700; line-height: 1.15; color: var(--pp-ink);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.pp-theme-title {
  margin-top: 4px; font-family: var(--font-display, 'Fraunces', Georgia, serif);
  font-size: clamp(1.45rem, 4.2cqi, 1.95rem); font-weight: 700; line-height: 1.12; letter-spacing: -0.01em;
  color: var(--pp-ink); text-wrap: balance;
}
.pp-theme-count {
  font-family: var(--font-display, 'Fraunces', Georgia, serif);
  font-size: 1.35rem; font-weight: 700; line-height: 1.1; color: var(--pp-ink);
}
.pp-lesson-title {
  margin-top: 2px; font-family: var(--font-display, 'Fraunces', Georgia, serif);
  font-size: 1.3rem; font-weight: 700; line-height: 1.18; color: var(--pp-ink); text-wrap: balance;
}
.pp-lesson-sub { margin-top: 6px; font-size: 14px; font-weight: 500; line-height: 1.45; color: var(--pp-ink-soft); }
.pp-hint { font-size: 13px; line-height: 1.45; color: var(--pp-ink-soft); }

/* Holder block */
.pp-holder { margin-top: 1rem; display: flex; align-items: center; gap: 1rem; }
.pp-stats { margin-top: 0.75rem; display: flex; flex-wrap: wrap; gap: 0.5rem 1.25rem; }
.pp-seal {
  flex-shrink: 0; width: 80px; height: 80px; border-radius: 9999px;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  border: 2px solid var(--color-gold);
  box-shadow: inset 0 0 0 4px var(--pp-paper), inset 0 0 0 5px var(--color-gold);
  background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--color-gold) 30%, transparent), color-mix(in srgb, var(--color-gold) 8%, transparent) 70%);
  transform: rotate(-6deg);
  transition: transform 180ms, box-shadow 180ms;
}
.pp-seal-caption { font-size: 9px; font-weight: 800; letter-spacing: 0.2em; text-transform: uppercase; color: var(--color-gold-dark); }
.pp-seal-level { font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 30px; font-weight: 800; line-height: 1; color: var(--color-gold-dark); }
.dark .pp-seal-caption { color: var(--color-gold); }
.dark .pp-seal-level { color: var(--color-gold-light); }
@container (max-width: 359px) {
  .pp-seal { width: 64px; height: 64px; }
  .pp-seal-level { font-size: 24px; }
}

/* Lesson block */
.pp-rule { display: flex; align-items: center; gap: 0.6rem; }
.pp-rule::before, .pp-rule::after { content: ''; flex: 1; border-top: 1.5px dashed var(--pp-line); }
.pp-area-lesson .pp-rule { display: none; }
@container (min-width: 700px) { .pp-area-lesson .pp-rule { display: flex; margin-top: 1.1rem; } }
.pp-chip {
  display: inline-flex; align-items: center; gap: 5px; min-height: 24px; padding: 0 9px; border-radius: 9999px;
  border: 1.25px solid var(--pp-line); font-size: 11px; font-weight: 700; color: var(--pp-ink-soft);
}
.pp-actions { margin-top: 1.25rem; display: flex; gap: 0.5rem; }
@container (min-width: 700px) { .pp-actions { margin-top: auto; padding-top: 1.25rem; padding-bottom: 1.1rem; } }
.pp-cta {
  flex: 1; min-height: 50px; border-radius: 14px; cursor: pointer;
  font-size: 13px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase;
  background: var(--pp-cover); color: var(--color-gold-light); box-shadow: 0 3px 0 var(--pp-cover-deep);
  transition: transform 120ms, box-shadow 120ms, filter 150ms;
}
.pp-cta:hover:not(:disabled) { filter: brightness(1.12); }
.pp-cta:active:not(:disabled) { transform: translateY(2px); box-shadow: 0 1px 0 var(--pp-cover-deep); }
.pp-cta:disabled { background: var(--pp-tint); color: var(--pp-ink-faint); box-shadow: none; cursor: not-allowed; border: 1.5px dashed var(--pp-line); }
.dark .pp-cta:not(:disabled) { background: var(--color-gold); color: var(--color-surface); box-shadow: 0 3px 0 var(--color-gold-dark); }
.dark .pp-cta:active:not(:disabled) { box-shadow: 0 1px 0 var(--color-gold-dark); }
.pp-ghost-btn {
  display: inline-flex; align-items: center; gap: 6px; flex-shrink: 0; min-height: 50px; padding: 0 14px;
  border-radius: 14px; border: 1.5px solid var(--pp-line); background: transparent; cursor: pointer;
  font-size: 12px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: var(--pp-ink-soft);
}
.pp-ghost-btn:hover:not(:disabled) { background: var(--pp-tint); color: var(--pp-ink); }
.pp-ghost-btn:disabled { opacity: 0.5; }
.pp-cta:focus-visible, .pp-ghost-btn:focus-visible, .pp-nav-btn:focus-visible, .pp-link:focus-visible {
  outline: 2px solid var(--color-gold); outline-offset: 2px;
}

/* MRZ */
.pp-mrz {
  font-family: ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace;
  font-size: 10.5px; line-height: 1.5; letter-spacing: 0.08em; color: var(--pp-ink-faint);
  border-top: 1px solid var(--pp-line); padding-top: 0.65rem; overflow: hidden; white-space: nowrap; opacity: 0.85;
}

/* Theme block */
.pp-meter { margin-top: 0.9rem; display: grid; grid-template-columns: repeat(6, 1fr); gap: 4px; }
.pp-meter span { height: 5px; border-radius: 9999px; background: var(--pp-line); }
.pp-meter span.is-done { background: var(--pp-cover); }
.dark .pp-meter span.is-done { background: var(--pp-gold); }
.pp-meter span.is-current {
  background: var(--color-gold);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-gold) 22%, transparent);
}
/* Dark mode: done segments are already gold, so the next one uses the light gold to stay distinct. */
.dark .pp-meter span.is-current {
  background: var(--color-gold-light);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-gold-light) 25%, transparent);
}
.pp-grid {
  margin-top: 0.85rem; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.35rem 0.5rem;
}
@container (min-width: 520px) and (max-width: 699px) {
  .pp-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@container (min-width: 700px) { .pp-grid { flex: 1; align-content: space-evenly; } }
.pp-slot {
  display: flex; width: 100%; flex-direction: column; align-items: center; cursor: pointer;
  padding: 8px 6px 10px; border-radius: 16px; border: 1.5px dashed transparent; background: transparent;
  transition: background 150ms, border-color 150ms;
}
.pp-slot:hover { background: var(--pp-tint); }
.pp-slot.is-selected { border-color: var(--pp-ink-faint); background: var(--pp-tint); }
.pp-slot:focus-visible { outline: 2px solid var(--color-gold); outline-offset: 2px; }
.pp-slot-tag { margin-top: 6px; font-size: 10px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; }
.pp-slot-title {
  margin-top: 2px; font-size: 12.5px; font-weight: 600; line-height: 1.3; text-align: center; color: var(--pp-ink-soft);
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.pp-stops { margin-top: 1rem; flex: 1; display: flex; flex-direction: column; justify-content: space-evenly; gap: 0.5rem; }
.pp-stop { flex-direction: row; gap: 1.1rem; padding: 12px 14px; }
.pp-stop-title {
  display: block; margin-top: 2px; font-family: var(--font-display, 'Fraunces', Georgia, serif);
  font-size: 1.2rem; font-weight: 700; line-height: 1.2; color: var(--pp-ink);
}
.pp-stop-status { margin-top: 4px; display: flex; align-items: center; gap: 5px; font-size: 13px; font-weight: 600; color: var(--pp-ink-soft); }
.pp-pager { margin-top: 1rem; display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
.pp-nav-btn {
  display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; flex-shrink: 0;
  border-radius: 9999px; border: 1.5px solid var(--pp-line); color: var(--pp-ink-soft); background: transparent; cursor: pointer;
  transition: background 150ms, transform 150ms;
}
.pp-nav-btn:hover:not(:disabled) { background: var(--pp-tint); color: var(--pp-ink); }
.pp-nav-btn:active:not(:disabled) { transform: scale(0.94); }
.pp-nav-btn:disabled { opacity: 0.3; cursor: not-allowed; }
.pp-link { font-size: 11px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: var(--pp-gold); cursor: pointer; border-radius: 6px; }
.pp-link:hover { text-decoration: underline; text-underline-offset: 3px; }

/* Page-turn motion
 * Open passport (>= 700px): a paper leaf turns over the spine — right-to-left
 * for "next", left-to-right for "prev" — and the page it uncovers fades in late.
 * Stacked layout: the whole page swings in from its edge like a turned sheet.
 */

@keyframes pp-in-open { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.pp-open { animation: pp-in-open 320ms cubic-bezier(0.16, 1, 0.3, 1) both; }

@keyframes pp-swing-next {
  0% { opacity: 0.7; transform: perspective(1400px) rotateY(-28deg) translateX(24px); }
  100% { opacity: 1; transform: none; }
}
@keyframes pp-swing-prev {
  0% { opacity: 0.7; transform: perspective(1400px) rotateY(28deg) translateX(-24px); }
  100% { opacity: 1; transform: none; }
}
.pp-flip-next { transform-origin: left center; animation: pp-swing-next 480ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.pp-flip-prev { transform-origin: right center; animation: pp-swing-prev 480ms cubic-bezier(0.22, 1, 0.36, 1) both; }

.pp-leaf, .pp-under { display: none; }
@container (min-width: 700px) {
  .pp-flip-next, .pp-flip-prev { animation: none; transform: none; }
  .pp-spread { perspective: 2200px; }
  .pp-leaf {
    display: block; position: absolute; z-index: 5; top: 0; bottom: 0; left: 50%; width: 50%;
    transform-origin: left center; transform-style: preserve-3d; pointer-events: none;
  }
  .pp-under {
    display: flex; flex-direction: column; position: absolute; z-index: 4; top: 0; bottom: 0; width: 50%;
    overflow: hidden; pointer-events: none; background: var(--pp-paper);
    animation: pp-under-hide 650ms linear both;
  }
  .pp-under-left { left: 0; }
  .pp-under-right { left: 50%; }
  .pp-leaf-face {
    display: flex; flex-direction: column; overflow: hidden;
    position: absolute; inset: 0;
    background-color: var(--pp-paper);
    background-image:
      repeating-radial-gradient(circle at 115% -5%, transparent 0 13px, var(--pp-guilloche) 13px 14px),
      linear-gradient(180deg, var(--pp-paper) 0%, var(--pp-paper-2) 100%);
  }
  .pp-leaf-face::after {
    /* shading that deepens while the leaf is lifted */
    content: ''; position: absolute; inset: 0;
    background: linear-gradient(90deg, color-mix(in srgb, var(--color-shadow) 22%, transparent) 0%, color-mix(in srgb, var(--color-shadow) 4%, transparent) 30%, color-mix(in srgb, var(--color-light) 10%, transparent) 75%, color-mix(in srgb, var(--color-shadow) 6%, transparent) 100%);
    animation: pp-leaf-shade 650ms ease-in-out both;
  }
  .pp-leaf-back { transform: rotateY(180deg); }
  .pp-leaf-face > .pp-area-theme, .pp-under > .pp-area-theme { flex: 1; }
  .pp-flip-next .pp-area-lesson { animation: pp-lesson-in 260ms ease-out both; }
  .pp-leaf-face > .pp-area-lesson, .pp-under > .pp-area-lesson { flex: 1; }
  .pp-leaf-face::after { z-index: 1; pointer-events: none; }
  .pp-leaf-next { animation: pp-leaf-turn-next 650ms linear both; }
  .pp-leaf-prev { animation: pp-leaf-turn-prev 650ms linear both; }
  /* Chromium culls these faces unreliably with backface-visibility (layered stamps
     leak through mirrored, the back face vanishes), so instead each
     face is switched on or off exactly when the leaf is edge-on (50%). */
  .pp-leaf-front { animation: pp-face-first 650ms linear both; }
  .pp-leaf-back { animation: pp-face-second 650ms linear both; }
  .pp-leaf-prev .pp-leaf-front { animation-name: pp-face-second; }
  .pp-leaf-prev .pp-leaf-back { animation-name: pp-face-first; }

}
/* Eased by hand so the leaf is edge-on (±90deg) at exactly 50%. */
@keyframes pp-leaf-turn-next {
  0% { transform: rotateY(0deg); opacity: 1; }
  15% { transform: rotateY(-12deg); }
  32% { transform: rotateY(-45deg); }
  50% { transform: rotateY(-90deg); }
  68% { transform: rotateY(-135deg); }
  85% { transform: rotateY(-168deg); }
  96% { transform: rotateY(-179deg); opacity: 1; }
  100% { transform: rotateY(-180deg); opacity: 0; }
}
@keyframes pp-leaf-turn-prev {
  0% { transform: rotateY(-180deg); opacity: 1; }
  15% { transform: rotateY(-168deg); }
  32% { transform: rotateY(-135deg); }
  50% { transform: rotateY(-90deg); }
  68% { transform: rotateY(-45deg); }
  85% { transform: rotateY(-12deg); }
  96% { transform: rotateY(-1deg); opacity: 1; }
  100% { transform: rotateY(0deg); opacity: 0; }
}
@keyframes pp-face-first { 0%, 49.9% { visibility: visible; } 50%, 100% { visibility: hidden; } }
@keyframes pp-face-second { 0%, 49.9% { visibility: hidden; } 50%, 100% { visibility: visible; } }
@keyframes pp-leaf-shade { 0%, 100% { opacity: 0; } 50% { opacity: 1; } }
/* The old page under the landing side disappears once the leaf covers it. */
@keyframes pp-lesson-in { from { opacity: 0.35; } to { opacity: 1; } }
@keyframes pp-under-hide { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }

@media (prefers-reduced-motion: reduce) {
  .pp-flip-next, .pp-flip-prev, .pp-open,
  .pp-flip-next *, .pp-flip-prev * { animation: none !important; }
  .pp-leaf, .pp-under { display: none !important; }
}
`;
