import { Tuca } from '@/components/mascot/Tuca';

type TucaGreetingProps = {
  firstName: string;
  currentStreak: number;
  totalLessonsCompleted: number;
};

function greeting({ firstName, currentStreak, totalLessonsCompleted }: TucaGreetingProps): string {
  const name = firstName || 'viajante';
  if (!totalLessonsCompleted) return `Oi, ${name}! Eu sou o Tuca. Vamos começar sua primeira lição?`;
  if (currentStreak >= 2) return `${currentStreak} dias seguidos, ${name}! Bora manter a sequência hoje?`;
  if (currentStreak === 1) return `Bom começo, ${name}! Volte amanhã para a sequência crescer.`;
  return `Que bom te ver de novo, ${name}! Uma lição hoje já recomeça a sequência.`;
}

/** Linha curta do mascote no topo do painel: cumprimenta e lembra da sequência. */
export function TucaGreeting(props: TucaGreetingProps) {
  return (
    <div className="flex items-center gap-2.5 px-4 pt-3 sm:px-1">
      <Tuca variant="cabeca" size={52} expression="feliz" motion="parado" className="shrink-0" />
      <p
        className="relative min-w-0 rounded-2xl rounded-bl-md border border-border bg-surface px-3.5 py-2 text-[14px] font-semibold leading-snug text-text-primary shadow-sm"
        role="status"
      >
        {greeting(props)}
      </p>
    </div>
  );
}
