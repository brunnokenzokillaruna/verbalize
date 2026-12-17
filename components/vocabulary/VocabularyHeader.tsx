import { BookOpen } from 'lucide-react';
import { PassportPageHeader } from '@/components/ui/PassportDesk';
import type { SupportedLanguage } from '@/types';

type VocabularyHeaderProps = {
  language: SupportedLanguage;
  langLabel: string;
};

export function VocabularyHeader({ language }: VocabularyHeaderProps) {
  return (
    <PassportPageHeader
      Icon={BookOpen}
      language={language}
      title="Vocabulário"
      subtitle="Revise o que está para hoje e consulte todas as palavras que você já viu."
    />
  );
}
