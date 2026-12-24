import { PassportDesk } from '@/components/ui/PassportDesk';
import { PassportLoader } from '@/components/ui/PassportLoader';
import { VocabularyHeader } from '@/components/vocabulary/VocabularyHeader';
import { useAuthStore } from '@/store/authStore';

export function VocabularyLoadingState() {
  const language = useAuthStore((st) => st.profile?.currentTargetLanguage) ?? 'fr';
  return (
    <PassportDesk>
      <VocabularyHeader language={language} langLabel="" />
      <PassportLoader surface="page" title="Carregando seu vocabulário…" />
    </PassportDesk>
  );
}
