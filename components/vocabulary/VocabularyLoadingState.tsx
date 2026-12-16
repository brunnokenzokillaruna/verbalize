import { BookOpen, Loader2 } from 'lucide-react';
import { PassportDesk } from '@/components/ui/PassportDesk';
import { VocabularyHeader } from '@/components/vocabulary/VocabularyHeader';
import { useAuthStore } from '@/store/authStore';

export function VocabularyLoadingState() {
  const language = useAuthStore((st) => st.profile?.currentTargetLanguage) ?? 'fr';
  return (
    <PassportDesk>
    <VocabularyHeader language={language} langLabel="" />
    <div className="flex min-h-[65dvh] flex-col items-center justify-center gap-4">
      <div
        className="flex h-16 w-16 items-center justify-center rounded-2xl animate-pulse"
        style={{ backgroundColor: 'var(--color-primary-light)' }}
      >
        <BookOpen size={28} style={{ color: 'var(--color-primary)' }} />
      </div>
      <div className="flex items-center gap-2">
        <Loader2 size={16} className="animate-spin" style={{ color: 'var(--color-primary)' }} />
        <p className="text-sm font-medium" style={{ color: 'var(--color-text-muted)' }}>
          Carregando vocabulário…
        </p>
      </div>
    </div>
    </PassportDesk>
  );
}
