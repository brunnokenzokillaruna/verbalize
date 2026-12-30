'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAudio } from '@/hooks/useAudio';
import { getCharacterVoice } from '@/lib/characterVoices';
import { GRAMMAR_CHAPTERS, type GrammarTopic } from '@/lib/grammarGuide/map';
import type { GrammarPage } from '@/lib/grammarGuide/schema';
import { SCENES } from '@/lib/passportScenes';
import { GrammarBlockView } from './GrammarBlocks';
import { GrammarPractice } from './GrammarPractice';
import { GrammarText } from './GrammarText';

const PRACTICE = 'treino';
const VOICE = getCharacterVoice('fr', 'Camille') ?? undefined;

type GrammarTopicPagesProps = {
  topic: GrammarTopic;
  page: GrammarPage;
  onBack: () => void;
};

/** One subject over the two pages: its parts on the left, the chosen part on the right. */
export function GrammarTopicPages({ topic, page, onBack }: GrammarTopicPagesProps) {
  const { speak, stop } = useAudio(VOICE);
  const [part, setPart] = useState(page.sections[0]!.id);
  const listRef = useRef<HTMLDivElement>(null);
  const partsRef = useRef<HTMLDivElement>(null);

  const parts = [...page.sections.map((s) => ({ id: s.id, label: s.label })), { id: PRACTICE, label: 'Treino' }];
  const at = parts.findIndex((p) => p.id === part);
  const prev = parts[at - 1];
  const next = parts[at + 1];
  const section = page.sections.find((s) => s.id === part);

  // A new part starts at its top, and its button stays in sight on phones.
  useEffect(() => {
    listRef.current?.scrollTo({ top: 0 });
    const row = partsRef.current;
    const button = row?.querySelector<HTMLElement>("[aria-current='true']");
    if (row && button)
      row.scrollTo({ left: button.offsetLeft - row.clientWidth / 2 + button.offsetWidth / 2, behavior: 'smooth' });
  }, [part]);

  function open(id: string) {
    stop();
    setPart(id);
  }
  const say = (text: string) => void speak(text, 'fr');

  return (
    <>
      <section className="vb-left gr-cover" aria-labelledby="topic-heading">
        <div className="gr-scene">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={SCENES.trabalho.src} alt="" draggable={false} style={{ objectPosition: SCENES.trabalho.focus }} />
        </div>
        <div className="gr-name">
          <button type="button" onClick={onBack} className="gr-back" aria-label="Todos os assuntos">
            <ArrowLeft size={20} strokeWidth={2.4} aria-hidden="true" />
          </button>
          <div className="min-w-0">
            <p className="gr-chapter">{GRAMMAR_CHAPTERS[topic.chapter]}</p>
            <h2 id="topic-heading">{topic.title}</h2>
          </div>
        </div>
        <p className="gr-summary">
          <GrammarText>{page.summary}</GrammarText>
        </p>
        <nav ref={partsRef} className="gr-parts" aria-label="Partes do assunto">
          {parts.map((p) => (
            <button key={p.id} type="button" aria-current={p.id === part ? 'true' : undefined} onClick={() => open(p.id)}>
              {p.label}
            </button>
          ))}
        </nav>
      </section>

      <section className="vb-right" aria-labelledby="part-heading">
        <div ref={listRef} key={part} className="vb-list gr-body" tabIndex={-1}>
          <h3 id="part-heading" className="vb-title">
            {section ? <GrammarText>{section.title}</GrammarText> : 'Agora é com você'}
          </h3>
          {section ? (
            <>
              {/* Phones have no room for it next to the title. */}
              {at === 0 && (
                <p className="gr-text gr-summary-phone">
                  <GrammarText>{page.summary}</GrammarText>
                </p>
              )}
              {section.blocks.map((block, i) => (
                <GrammarBlockView key={i} block={block} onSpeak={say} />
              ))}
            </>
          ) : (
            <GrammarPractice items={page.practice} onSpeak={say} onDone={onBack} />
          )}
        </div>
        <div className="vb-steps gr-steps">
          {prev && (
            <button
              type="button"
              onClick={() => open(prev.id)}
              aria-label={`Parte anterior: ${prev.label}`}
              className="pp-ghost-btn vb-step"
            >
              <ChevronLeft size={20} strokeWidth={2.4} aria-hidden="true" />
              {!next && prev.label}
            </button>
          )}
          {next && (
            <button type="button" onClick={() => open(next.id)} className="pp-cta vb-step gap-1.5">
              <span className="truncate">{next.id === PRACTICE ? 'Treinar' : next.label}</span>
              <ChevronRight size={20} strokeWidth={2.4} aria-hidden="true" />
            </button>
          )}
        </div>
      </section>
    </>
  );
}
