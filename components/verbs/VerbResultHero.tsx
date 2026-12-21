import Image from 'next/image';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { AudioPlayerButton } from '@/components/lesson/AudioPlayerButton';
import type { SupportedLanguage } from '@/types';

type VerbResultHeroProps = {
  infinitive: string;
  translation: string;
  language: SupportedLanguage;
  langLabel: string;
  /** Photo of the verb's meaning; undefined while it loads, null when none fits. */
  imageUrl?: string | null;
  onClear: () => void;
};

/** Top of a verb's page: the way back, then the verb itself as the page's main heading. */
export function VerbResultHero({
  infinitive,
  translation,
  language,
  langLabel,
  imageUrl,
  onClear,
}: VerbResultHeroProps) {
  return (
    <header className="flex flex-col gap-3">
      <button
        type="button"
        onClick={onClear}
        className="-ml-2 inline-flex min-h-[44px] items-center gap-1.5 self-start rounded-lg px-2 text-sm font-semibold text-text-secondary hover:text-text-primary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <ArrowLeft size={16} strokeWidth={2.25} aria-hidden />
        Seus verbos
      </button>

      {imageUrl !== null && (
        <div
          className="relative w-full overflow-hidden rounded-2xl border border-border"
          style={{ aspectRatio: '16/9', backgroundColor: 'var(--color-verb-bg)' }}
        >
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={translation ? `${infinitive}: ${translation}` : infinitive}
              fill
              sizes="(max-width: 768px) 100vw, 640px"
              className="object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center" aria-label="Carregando imagem">
              <Loader2 size={22} className="animate-spin" style={{ color: 'var(--color-verb)' }} aria-hidden />
            </div>
          )}
        </div>
      )}

      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold text-text-muted">Verbo em {langLabel.toLowerCase()}</p>
          <h2 className="mt-0.5 break-words font-display text-[40px] sm:text-5xl font-bold leading-[1.05] tracking-tight text-text-primary">
            {infinitive}
          </h2>
          {translation && <p className="mt-1.5 text-[17px] leading-snug text-text-secondary">{translation}</p>}
        </div>
        <AudioPlayerButton text={infinitive} language={language} size="md" />
      </div>
    </header>
  );
}
