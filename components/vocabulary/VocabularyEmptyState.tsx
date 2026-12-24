'use client';

import Link from 'next/link';
import { TucaScene } from '@/components/dashboard/TucaScene';
import { useTucaTips, type TucaLine } from '@/components/dashboard/useTucaTips';
import { PassportBook } from '@/components/ui/PassportBook';
import { SCENES } from '@/lib/passportScenes';
import { useAuthStore } from '@/store/authStore';

const TIPS: TucaLine[] = [
  { text: 'As gavetas ainda estão vazias. Vamos encher a primeira?', expression: 'animado' },
];

export function VocabularyEmptyState() {
  const language = useAuthStore((st) => st.profile?.currentTargetLanguage) ?? 'fr';
  const tuca = useTucaTips(TIPS);
  return (
    <PassportBook title="Vocabulário" language={language}>
      <section className="vb-left">
        <div className="vb-scene">
          <TucaScene scene={SCENES.biblioteca} {...tuca} />
        </div>
        <div className="vb-today">
          <h2 className="vb-title">Nenhuma palavra ainda</h2>
          <p className="vb-sub">Conclua sua primeira lição e as palavras que você aprender aparecem aqui.</p>
          <Link href="/dashboard" className="pp-cta vb-cta">
            Ir para a próxima lição
          </Link>
        </div>
      </section>
    </PassportBook>
  );
}
