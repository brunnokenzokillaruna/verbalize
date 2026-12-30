import type { TucaExpression } from '@/components/mascot/Tuca';
import { accessoryForDate, type TucaAccessory } from '@/lib/tucaAcessorios';

/**
 * As falas do Tuca fora do conteúdo das lições. O jeito de falar dele está em
 * docs/licoes/guia.md ("Falas do Tuca"): leia antes de escrever uma fala nova.
 */

export type TucaLine = { text: string; expression: TucaExpression };

/** A fala da vez. O mesmo `turn` dá sempre a mesma fala, então ela não muda enquanto está na tela. */
export function pickLine<T>(lines: readonly T[], turn: number): T {
  return lines[Math.abs(Math.trunc(turn)) % lines.length]!;
}

// ── Reações curtas, dentro das lições e das revisões ─────────────────────────

const PRAISE = ['Isso!', 'Boa!', 'Mandou bem!', 'É isso aí!', 'Que beleza!'] as const;

/** Um elogio curto, diferente a cada item. Vem antes da explicação do acerto. */
export const praise = (turn: number) => pickLine(PRAISE, turn);

const KEEP_TALKING = [
  'Falou bonito! E a conversa continua.',
  'Boa! Deu para entender tudo. Vamos à próxima fala.',
  'Olha você conversando! Responda à próxima.',
] as const;

/** No meio de uma conversa, depois de uma resposta aceita. */
export const keepTalking = (turn: number) => pickLine(KEEP_TALKING, turn);

export const HELPED_LINE = 'Pedir ajuda também é aprender. A próxima é sua!';

// ── Início ───────────────────────────────────────────────────────────────────

export type DashboardLinesInput = {
  firstName: string;
  currentStreak: number;
  totalLessonsCompleted: number;
  /** Título da próxima lição do passaporte. */
  nextLessonTitle?: string;
  lessonsDone: number;
  lessonsTotal: number;
};

const DASHBOARD_TIPS: readonly TucaLine[] = [
  { text: 'Fale em voz alta, mesmo baixinho. A boca também precisa treinar!', expression: 'feliz' },
  { text: 'Errou? Faz parte! É assim que a gente descobre o que falta.', expression: 'piscadinha' },
  { text: 'Travou na lição? Toque em “Dúvida”. Explico quantas vezes precisar.', expression: 'feliz' },
  { text: 'Dez minutinhos por dia rendem mais do que uma hora só no domingo.', expression: 'pensativo' },
  { text: 'Sotaque não é defeito. É prova de que você fala mais de uma língua!', expression: 'animado' },
  { text: 'Dia corrido? Uma lição só já vale. Eu comemoro do mesmo jeito!', expression: 'animado' },
  { text: 'Já passei cada vergonha falando outra língua… E sobrevivi!', expression: 'piscadinha' },
  { text: 'Não entendeu tudo? Normal. Pesque uma palavra e puxe o fio.', expression: 'pensativo' },
  { text: 'Música na língua que você estuda conta como treino. Solte a voz!', expression: 'animado' },
];

/** O que ele diz quando está de acessório por causa da data. */
const SEASON_LINES: Partial<Record<TucaAccessory, TucaLine>> = {
  natal: { text: 'Gostou do meu gorro? O Natal me deixa todo bobo!', expression: 'animado' },
  festa: { text: 'Ano novo, palavras novas! Já estou até de chapéu.', expression: 'animado' },
  junina: { text: 'Olha a cobra! É mentira. Mas a lição de hoje é de verdade.', expression: 'piscadinha' },
  boina: { text: 'Hoje é dia de festa em francês. Tirei a boina do armário!', expression: 'animado' },
  bruxa: { text: 'Buu! Assustou? Errar uma palavra não assusta ninguém aqui.', expression: 'surpreso' },
};

const CELEBRATIONS = [
  'Mais um selo carimbado! Que orgulho de você.',
  'Carimbou! Eu sabia que você conseguia.',
  'Olha esse selo novo! Ficou lindo no seu passaporte.',
] as const;

/** Quando uma lição acaba de ganhar o carimbo. */
export const celebrationLine = (lessonsDone: number): TucaLine => ({
  text: pickLine(CELEBRATIONS, lessonsDone),
  expression: 'animado',
});

function hello(now: Date): string {
  const hour = now.getHours();
  if (hour >= 5 && hour < 12) return 'Bom dia';
  return hour >= 12 && hour < 18 ? 'Boa tarde' : 'Boa noite';
}

function greeting(p: DashboardLinesInput, now: Date): TucaLine {
  const name = p.firstName || 'viajante';
  const streak = p.currentStreak;
  if (!p.totalLessonsCompleted) {
    return { text: `${hello(now)}, ${name}! Eu sou o Tuca, seu parceiro de viagem.`, expression: 'animado' };
  }
  if (streak >= 30) {
    return { text: `${streak} dias seguidos! Isso não é sorte, ${name}. É você.`, expression: 'animado' };
  }
  if (streak >= 7) {
    return { text: `${streak} dias seguidos, ${name}! Estou batendo as asas aqui.`, expression: 'animado' };
  }
  if (streak >= 2) {
    return { text: `${hello(now)}, ${name}! ${streak} dias seguidos. Você pegou o ritmo!`, expression: 'animado' };
  }
  if (streak === 1) {
    return { text: `${hello(now)}, ${name}! O primeiro dia já foi. Amanhã tem mais?`, expression: 'feliz' };
  }
  return { text: `Que saudade, ${name}! Sem culpa: a gente recomeça daqui.`, expression: 'feliz' };
}

function progressLine(done: number, total: number): TucaLine | null {
  if (done <= 0 || total <= 0) return null;
  if (done >= total) return { text: 'Passaporte completo! Olhe tudo o que você percorreu.', expression: 'animado' };
  if (done === 1) return { text: 'Seu primeiro selo! Esse a gente nunca esquece.', expression: 'animado' };
  if (done * 2 >= total) {
    return { text: `${done} de ${total} lições. Já passou da metade, acredita?`, expression: 'surpreso' };
  }
  return { text: `${done} selos no passaporte! Lembra de quando não tinha nenhum?`, expression: 'piscadinha' };
}

/** As falas do início, em ordem. A data muda o cumprimento e a dica que vem primeiro. */
export function buildDashboardLines(p: DashboardLinesInput, now: Date): TucaLine[] {
  const lines = [greeting(p, now)];
  if (!p.totalLessonsCompleted) {
    lines.push({ text: 'Frio na barriga? Normal! Vá sem pressa, que eu fico do seu lado.', expression: 'piscadinha' });
  }
  if (p.nextLessonTitle) {
    lines.push({ text: `Próxima parada: ${p.nextLessonTitle}. Vem comigo?`, expression: 'animado' });
  }
  const season = accessoryForDate(now);
  const seasonLine = season && SEASON_LINES[season];
  if (seasonLine) lines.push(seasonLine);
  const progress = progressLine(p.lessonsDone, p.lessonsTotal);
  if (progress) lines.push(progress);

  const first = now.getDate() % DASHBOARD_TIPS.length;
  return [...lines, ...DASHBOARD_TIPS.slice(first), ...DASHBOARD_TIPS.slice(0, first)];
}

// ── Vocabulário ──────────────────────────────────────────────────────────────

export const VOCABULARY_DUE_LINES: readonly TucaLine[] = [
  { text: 'Essas palavras estão com saudade de você. Três minutinhos?', expression: 'animado' },
  { text: 'Esqueceu alguma? Acontece! Ela só volta mais cedo, sem bronca.', expression: 'piscadinha' },
  { text: 'Diga a palavra em voz alta antes de virar o cartão. Vai por mim!', expression: 'feliz' },
  { text: 'Cada palavra lembrada hoje é uma travada a menos na conversa.', expression: 'pensativo' },
];

export const VOCABULARY_DONE_LINES: readonly TucaLine[] = [
  { text: 'Tudo guardado na gaveta certa. Que orgulho de você!', expression: 'animado' },
  { text: 'Pode descansar! Na hora certa eu separo as próximas.', expression: 'piscadinha' },
  { text: 'Revisar é a parte que muita gente pula. Você, não!', expression: 'animado' },
];

export const VOCABULARY_EMPTY_LINES: readonly TucaLine[] = [
  { text: 'As gavetas ainda estão vazias. Vamos encher a primeira?', expression: 'animado' },
  { text: 'Toda coleção começa com uma palavra. Qual vai ser a sua?', expression: 'feliz' },
];

// ── Verbos ───────────────────────────────────────────────────────────────────

export const VERB_LINES: readonly TucaLine[] = [
  { text: 'Verbo é igual bota: quanto mais usa, mais confortável fica.', expression: 'piscadinha' },
  { text: 'Só um minutinho no relógio. Topa bater o seu recorde?', expression: 'animado' },
  { text: 'Toque em um verbo e eu mostro todas as formas, com áudio.', expression: 'feliz' },
  { text: 'Tropeçou na conjugação? Respire e tente outra vez. Ela pega!', expression: 'feliz' },
];

export const VERB_EMPTY_LINES: readonly TucaLine[] = [
  { text: 'Já pode pesquisar qualquer verbo. Eu conjugo para você!', expression: 'animado' },
  { text: 'A oficina está quietinha… Faça uma lição e ela enche de verbos!', expression: 'piscadinha' },
];

// ── Gramática ────────────────────────────────────────────────────────────────

export const GRAMMAR_LINES: readonly TucaLine[] = [
  { text: 'A lição mostrou o caminho. Aqui a gente olha o mapa com calma.', expression: 'feliz' },
  { text: 'Regra boa é regra que você usa. Leia uma parte e já treine!', expression: 'animado' },
  { text: 'Duas palavras parecidas? Eu também já troquei. Vem comparar!', expression: 'piscadinha' },
];

// ── Conversa ─────────────────────────────────────────────────────────────────

export const ROLEPLAY_LINES: readonly TucaLine[] = [
  { text: 'Escolha a cena e fale do seu jeito. Aqui pode errar à vontade!', expression: 'animado' },
  { text: 'Deu branco? Acontece! Dá para pedir ajuda no meio da conversa.', expression: 'piscadinha' },
  { text: 'Respire e fale sem pressa. O personagem espera você terminar.', expression: 'feliz' },
  { text: 'Frio na barriga é normal. Diga a primeira frase e ele diminui!', expression: 'feliz' },
];

export const ROLEPLAY_CUSTOM_LINE: TucaLine = {
  text: 'Onde vocês estão? O que você quer resolver? Conte tudo, que eu monto a cena!',
  expression: 'animado',
};

// ── Perfil ───────────────────────────────────────────────────────────────────

const PROFILE_LINES: readonly TucaLine[] = [
  { text: 'Me conta do que você gosta? Eu coloco nas lições.', expression: 'feliz' },
  { text: 'Na foto do meu passaporte eu saí piscando. Acontece!', expression: 'piscadinha' },
];
const PROFILE_NEW: readonly TucaLine[] = [
  { text: 'Passaporte novinho! Mal posso esperar pelos carimbos.', expression: 'animado' },
  ...PROFILE_LINES,
];
const PROFILE_TRAVELLED: readonly TucaLine[] = [
  { text: 'Olha só o tanto que você já andou! Dá um orgulho…', expression: 'animado' },
  ...PROFILE_LINES,
];

export const profileLines = (lessonsCompleted: number) =>
  lessonsCompleted > 0 ? PROFILE_TRAVELLED : PROFILE_NEW;

// ── Fim de lição e de treino ─────────────────────────────────────────────────

/** Debaixo do resultado da lição. De 80% para cima, ela não entra na revisão. */
export function lessonResultLine(pct: number): string {
  if (pct >= 100) return 'Nem uma pena fora do lugar! Esta lição nem precisa de revisão.';
  if (pct >= 80) return 'Que orgulho! Você foi tão bem que esta lição não precisa de revisão.';
  if (pct >= 50) return 'Você foi até o fim, e isso conta muito. O que escapou a gente treina de novo.';
  return 'Essa foi puxada, né? E você não desistiu. É assim que se aprende uma língua.';
}

/** Quantas palavras ficaram na memória numa revisão de vocabulário. */
export function reviewResultLine(correct: number, total: number): string {
  const missed = total - correct;
  if (missed <= 0) return 'Todas na ponta da língua! Agora elas demoram mais para voltar.';
  if (correct === 0) return 'Hoje não foi o dia, e tudo bem. Elas voltam mais cedo e a gente tenta de novo.';
  if (missed === 1) return 'Só uma escapou. Ela volta mais cedo, e aí você pega!';
  return `As outras ${missed} só precisam de mais um encontro. Elas voltam mais cedo.`;
}

/** O resultado do minuto de conjugação. */
export function drillResultLine(correct: number, attempted: number): string {
  if (attempted === 0) return 'O relógio foi mais rápido desta vez. Respire e tente de novo!';
  const score = `Você acertou ${correct} de ${attempted}.`;
  if (correct / attempted >= 0.9) return `${score} Está na ponta da língua!`;
  if (correct / attempted >= 0.5) return `${score} Está pegando o jeito!`;
  return `${score} Cada rodada deixa a próxima mais fácil.`;
}
