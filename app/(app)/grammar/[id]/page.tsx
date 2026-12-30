'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { GRAMMAR_CSS } from '@/components/grammar/grammarCss';
import { GrammarTopicPages } from '@/components/grammar/GrammarTopicPages';
import { useGrammarLesson } from '@/components/grammar/useGrammarLesson';
import { PassportBook } from '@/components/ui/PassportBook';
import { PassportLoader } from '@/components/ui/PassportLoader';
import { getGrammarTopic, isTopicOpen, openingLessonNumber } from '@/lib/grammarGuide/map';
import { loadGrammarPage } from '@/lib/grammarGuide/pages';
import type { GrammarPage } from '@/lib/grammarGuide/schema';

export default function GrammarTopicPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const lesson = useGrammarLesson();
  const topic = getGrammarTopic(id);
  const open = !!topic && isTopicOpen(topic, lesson);
  const [page, setPage] = useState<GrammarPage | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    setPage(undefined);
    loadGrammarPage(id)
      .catch(() => null)
      .then((loaded) => {
        if (active) setPage(loaded);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const back = () => router.push('/grammar');

  if (open && page === undefined) return <PassportLoader title="Abrindo o assunto…" />;
  if (!topic || !open || !page) {
    return (
      <PassportBook title="Gramática" language="fr">
        <section className="vb-left justify-center gap-4 p-6 text-center">
          <h2 className="vb-title">{topic?.title ?? 'Não achei este assunto'}</h2>
          <p className="vb-sub">
            {topic && !open
              ? `Este assunto abre na lição ${openingLessonNumber(topic)}. Você está na ${lesson}.`
              : topic
                ? 'A explicação não está disponível agora. Tente de novo em alguns instantes.'
                : 'O endereço pode ter mudado. Procure na lista de assuntos.'}
          </p>
          <button type="button" onClick={back} className="pp-cta vb-cta">
            Ver os assuntos
          </button>
        </section>
      </PassportBook>
    );
  }
  return (
    <PassportBook title={`Gramática: ${topic.title}`} language="fr" className="is-topic">
      <style dangerouslySetInnerHTML={{ __html: GRAMMAR_CSS }} />
      <GrammarTopicPages key={id} topic={topic} page={page} onBack={back} />
    </PassportBook>
  );
}
