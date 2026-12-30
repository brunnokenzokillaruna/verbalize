'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronRight, Lock, Search, X } from 'lucide-react';
import { TucaScene } from '@/components/dashboard/TucaScene';
import { useTucaTips } from '@/components/dashboard/useTucaTips';
import {
  GRAMMAR_CHAPTERS,
  GRAMMAR_TOPICS,
  isTopicOpen,
  openingLessonNumber,
  type GrammarChapter,
  type GrammarTopic,
} from '@/lib/grammarGuide/map';
import { WRITTEN_TOPIC_IDS } from '@/lib/grammarGuide/pages';
import { SCENES } from '@/lib/passportScenes';
import { GRAMMAR_LINES } from '@/lib/tucaFalas';
import { normalizeForSearch } from '@/utils/vocabPageHelpers';

type View = 'open' | 'all';
type Filter = GrammarChapter | 'par' | null;

const CHAPTERS = Object.entries(GRAMMAR_CHAPTERS) as [GrammarChapter, string][];
const canRead = (topic: GrammarTopic, lesson: number) => WRITTEN_TOPIC_IDS.has(topic.id) && isTopicOpen(topic, lesson);

type GrammarIndexPagesProps = {
  /** Position in the course of the lesson the learner is in. */
  lesson: number;
  /** Which page a phone shows. */
  page: 'left' | 'right';
  onPage: (page: 'left' | 'right') => void;
};

/** The guide: the newest subject on the left, and every subject by chapter on the right. */
export function GrammarIndexPages({ lesson, page, onPage }: GrammarIndexPagesProps) {
  const [view, setView] = useState<View>('open');
  const [filter, setFilter] = useState<Filter>(null);
  const [query, setQuery] = useState('');
  const tuca = useTucaTips(GRAMMAR_LINES);

  const readable = useMemo(() => GRAMMAR_TOPICS.filter((t) => canRead(t, lesson)), [lesson]);
  // The subject opened by the lesson closest to the current one.
  const newest = readable.reduce<GrammarTopic | null>(
    (best, t) => (!best || openingLessonNumber(t) > openingLessonNumber(best) ? t : best),
    null,
  );
  const nextWritten = GRAMMAR_TOPICS.filter((t) => WRITTEN_TOPIC_IDS.has(t.id) && !isTopicOpen(t, lesson)).sort(
    (a, b) => openingLessonNumber(a) - openingLessonNumber(b),
  )[0];

  const needle = normalizeForSearch(query.trim());
  // A search looks at every subject, so nobody thinks that one is missing.
  const base = view === 'open' && !needle ? readable : GRAMMAR_TOPICS;
  const shown = base.filter(
    (t) =>
      (!filter || (filter === 'par' ? t.kind === 'par' : t.chapter === filter)) &&
      (!needle || normalizeForSearch(`${t.title} ${t.covers}`).includes(needle)),
  );
  const groups = CHAPTERS.map(([id, name]) => ({ id, name, topics: shown.filter((t) => t.chapter === id) })).filter(
    (g) => g.topics.length > 0,
  );

  return (
    <>
      <nav className="vb-tabs" aria-label="Páginas da gramática">
        {(
          [
            { key: 'left', label: 'Agora' },
            { key: 'right', label: 'Assuntos', count: readable.length },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            aria-current={page === tab.key ? 'page' : undefined}
            onClick={() => onPage(tab.key)}
          >
            {tab.label}
            {'count' in tab && <span>{tab.count}</span>}
          </button>
        ))}
      </nav>

      <section className="vb-left" aria-labelledby="now-heading">
        <div className="vb-scene">
          <TucaScene scene={SCENES.trabalho} {...tuca} />
        </div>
        <div className="vb-today">
          <h2 id="now-heading" className="vb-title">
            {newest ? newest.title : 'A gramática abre com as lições'}
          </h2>
          <p className="vb-sub">
            {newest
              ? newest.covers
              : nextWritten
                ? `O primeiro assunto é “${nextWritten.title}”. Ele abre na lição ${openingLessonNumber(nextWritten)}, e você está na ${lesson}.`
                : 'Cada lição de gramática abre aqui uma explicação completa.'}
          </p>
          {newest && (
            <Link href={`/grammar/${newest.id}`} className="pp-cta vb-cta">
              Abrir o assunto
              <ChevronRight size={20} strokeWidth={2.4} aria-hidden="true" />
            </Link>
          )}
        </div>
      </section>

      <section className="vb-right" aria-labelledby="topics-heading">
        <div className="vb-words-head">
          <h2 id="topics-heading" className="vb-title vb-words-title">
            Assuntos
          </h2>
          <div className="vb-seg" role="group" aria-label="Quais assuntos mostrar">
            <button type="button" aria-pressed={view === 'open'} onClick={() => setView('open')}>
              Abertos <span className="vb-seg-count">{readable.length}</span>
            </button>
            <button type="button" aria-pressed={view === 'all'} onClick={() => setView('all')}>
              Todos <span className="vb-seg-count">{GRAMMAR_TOPICS.length}</span>
            </button>
          </div>
        </div>
        <div className="vb-tools">
          <div className="vb-search">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar: futuro, savoir, plural…"
              aria-label="Qual assunto você procura?"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Limpar busca">
                <X size={17} />
              </button>
            )}
          </div>
        </div>
        <div className="vb-filters" role="group" aria-label="Filtrar por tipo">
          {([[null, 'Tudo'], ['par', 'Pares que confundem'], ...CHAPTERS] as [Filter, string][]).map(([id, name]) => (
            <button key={name} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>
              {name}
            </button>
          ))}
        </div>

        <div className="vb-list" tabIndex={-1}>
          {groups.length === 0 && (
            <p className="gr-text py-6 text-center">
              {needle
                ? `Nada com “${query.trim()}”. Tente outra palavra.`
                : 'Nada aberto aqui ainda. Continue as lições e os assuntos vão se abrindo.'}
            </p>
          )}
          {groups.map((group) => (
            <section key={group.id} className="gr-group" aria-labelledby={`chapter-${group.id}`}>
              <h3 id={`chapter-${group.id}`}>{group.name}</h3>
              <ul>
                {group.topics.map((topic) => (
                  <TopicRow key={topic.id} topic={topic} lesson={lesson} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>
    </>
  );
}

function TopicRow({ topic, lesson }: { topic: GrammarTopic; lesson: number }) {
  const open = isTopicOpen(topic, lesson);
  const text = (
    <span className="min-w-0 flex-1">
      <span className="gr-row-title">{topic.title}</span>
      <span className="gr-row-note">{topic.covers}</span>
    </span>
  );
  if (canRead(topic, lesson))
    return (
      <li>
        <Link href={`/grammar/${topic.id}`} className="gr-row">
          {text}
          <ChevronRight size={20} strokeWidth={2.2} aria-hidden="true" />
        </Link>
      </li>
    );
  return (
    <li className="gr-row is-closed">
      {text}
      <span className="gr-row-state">
        {!open && <Lock size={14} strokeWidth={2.4} aria-hidden="true" />}
        {open ? 'Em breve' : `Lição ${openingLessonNumber(topic)}`}
      </span>
    </li>
  );
}
