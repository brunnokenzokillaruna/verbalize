'use client';

import { useState } from 'react';
import { GrammarIndexPages } from '@/components/grammar/GrammarIndexPages';
import { GRAMMAR_CSS } from '@/components/grammar/grammarCss';
import { useGrammarPreviewParam } from '@/components/grammar/useGrammarPreview';
import { useGrammarLesson } from '@/components/grammar/useGrammarLesson';
import { PassportBook, type PassportBookPage } from '@/components/ui/PassportBook';

export default function GrammarGuidePage() {
  const lesson = useGrammarLesson();
  const [page, setPage] = useState<PassportBookPage>('left');
  useGrammarPreviewParam();
  return (
    <PassportBook title="Gramática" language="fr" page={page}>
      <style dangerouslySetInnerHTML={{ __html: GRAMMAR_CSS }} />
      <GrammarIndexPages lesson={lesson} page={page} onPage={setPage} />
    </PassportBook>
  );
}
