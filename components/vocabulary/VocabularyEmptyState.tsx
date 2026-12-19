import { BookOpen, Brain, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { PassportDesk, PassportSheet } from '@/components/ui/PassportDesk';
import { VocabularyHeader } from '@/components/vocabulary/VocabularyHeader';
import { useAuthStore } from '@/store/authStore';

export function VocabularyEmptyState() {
  const language = useAuthStore((st) => st.profile?.currentTargetLanguage) ?? 'fr';
  return (
    <PassportDesk>
    <VocabularyHeader language={language} langLabel="" />
    <div className="px-2.5 sm:px-5 pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] md:pb-12">
    <PassportSheet innerClassName="flex flex-col items-center justify-center gap-5 px-6 py-12 sm:py-16 text-center">
      <div
        className="flex h-20 w-20 items-center justify-center rounded-3xl"
        style={{
          background: 'linear-gradient(135deg, var(--color-primary-light), var(--color-primary-light))',
          border: '1.5px solid var(--color-border)',
        }}
      >
        <BookOpen size={36} style={{ color: 'var(--color-primary)' }} />
      </div>
      <div>
        <h2 className="font-display text-2xl font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          Nenhuma palavra ainda
        </h2>
        <p
          className="mt-2 text-sm leading-relaxed max-w-xs mx-auto"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          Conclua sua primeira lição e as palavras que você aprender aparecerão aqui.
        </p>
      </div>
      <div className="flex gap-2 mt-2">
        {[
          <BookOpen key="book" size={18} style={{ color: 'var(--color-primary)' }} />,
          <Brain key="brain" size={18} style={{ color: 'var(--color-verb)' }} />,
          <Sparkles key="sparkles" size={18} style={{ color: 'var(--color-warning)' }} />,
        ].map((icon, i) => (
          <span
            key={i}
            className="flex h-10 w-10 items-center justify-center rounded-xl animate-float"
            style={{
              backgroundColor: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              animationDelay: `${i * 0.4}s`,
            }}
          >
            {icon}
          </span>
        ))}
      </div>
      <Link
        href="/dashboard"
        className="mt-1 inline-flex items-center justify-center rounded-2xl px-6 py-3 text-sm font-extrabold text-on-accent transition-transform active:translate-y-[2px]"
        style={{ backgroundColor: 'var(--color-primary)', boxShadow: '0 3px 0 var(--color-primary-dark)' }}
      >
        Ir para a próxima lição
      </Link>
    </PassportSheet>
    </div>
    </PassportDesk>
  );
}
