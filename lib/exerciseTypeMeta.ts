import type { ExerciseType, SupportedLanguage, ProficiencyLevel } from '@/types';
import type { LucideIcon } from 'lucide-react';
import type { ImmersionMode } from '@/lib/immersion';
import {
  shouldUseTargetLanguageInstructions,
  EXERCISE_INSTRUCTIONS_TARGET,
} from '@/lib/immersion';
import {
  Braces,
  BookOpen,
  AudioLines,
  Ear,
  GitBranch,
  ImageIcon,
  Link2,
  MessageCircle,
  Mic,
  PenLine,
  Podcast,
  Puzzle,
  ShieldAlert,
  Shuffle,
  Sparkles,
  RefreshCw,
  Subtitles,
  Type,
  Voicemail,
  UserCog,
  Volume2,
  Waves,
  Zap,
} from 'lucide-react';

export type ExerciseShellVariant =
  | 'prompt'
  | 'build'
  | 'produce'
  | 'oral'
  | 'dialogue'
  | 'trap'
  | 'scan'
  | 'link'
  | 'visual'
  | 'speed';

export interface ExerciseTypeMeta {
  title: string;
  instruction: string;
  icon: LucideIcon;
  accent: string;
  accentBg: string;
  accentBorder: string;
  variant: ExerciseShellVariant;
}

export const EXERCISE_TYPE_META: Record<ExerciseType, ExerciseTypeMeta> = {
  'context-choice': {
    title: 'Escolha contextual',
    instruction: 'Qual palavra completa a frase?',
    icon: Sparkles,
    accent: 'var(--color-vocab)',
    accentBg: 'var(--color-vocab-bg)',
    accentBorder: 'color-mix(in srgb, var(--color-vocab) 35%, transparent)',
    variant: 'prompt',
  },
  'sentence-builder': {
    title: 'Monte a frase',
    instruction: 'Toque nas palavras na ordem certa.',
    icon: Puzzle,
    accent: 'var(--color-primary)',
    accentBg: 'var(--color-primary-light)',
    accentBorder: 'color-mix(in srgb, var(--color-primary) 30%, transparent)',
    variant: 'build',
  },
  'image-match': {
    title: 'Associe a imagem',
    instruction: 'Qual foto representa a palavra?',
    icon: ImageIcon,
    accent: 'var(--color-warning)',
    accentBg: 'var(--color-warning-bg)',
    accentBorder: 'var(--color-warning-border)',
    variant: 'visual',
  },
  'reverse-translation': {
    title: 'Traduza livremente',
    instruction: 'Escreva a frase no idioma-alvo.',
    icon: PenLine,
    accent: 'var(--color-success)',
    accentBg: 'color-mix(in srgb, var(--color-success) 12%, transparent)',
    accentBorder: 'color-mix(in srgb, var(--color-success) 35%, transparent)',
    variant: 'produce',
  },
  'word-bank-translation': {
    title: 'Banco de palavras',
    instruction: 'Monte a tradução com os blocos.',
    icon: Braces,
    accent: 'var(--color-info)',
    accentBg: 'color-mix(in srgb, var(--color-info) 12%, transparent)',
    accentBorder: 'color-mix(in srgb, var(--color-info) 35%, transparent)',
    variant: 'build',
  },
  'bridge-choice': {
    title: 'Ponte PT-BR',
    instruction: 'Evite a tradução literal do português.',
    icon: GitBranch,
    accent: 'var(--color-verb)',
    accentBg: 'var(--color-verb-bg)',
    accentBorder: 'color-mix(in srgb, var(--color-verb) 35%, transparent)',
    variant: 'trap',
  },
  'listen-and-select': {
    title: 'Ouça e escolha',
    instruction: 'Qual transcrição bate com o áudio?',
    icon: Ear,
    accent: 'var(--color-info)',
    accentBg: 'color-mix(in srgb, var(--color-info) 10%, transparent)',
    accentBorder: 'color-mix(in srgb, var(--color-info) 30%, transparent)',
    variant: 'oral',
  },
  'listening-comprehension': {
    title: 'Compreensão auditiva',
    instruction: 'Ouça o diálogo e responda sobre o significado.',
    icon: Ear,
    accent: 'var(--color-primary)',
    accentBg: 'var(--color-primary-light)',
    accentBorder: 'color-mix(in srgb, var(--color-primary) 30%, transparent)',
    variant: 'oral',
  },
  'audio-dictation': {
    title: 'Ditado',
    instruction: 'Ouça e escreva o que você ouviu.',
    icon: Volume2,
    accent: 'var(--color-verb)',
    accentBg: 'color-mix(in srgb, var(--color-verb) 10%, transparent)',
    accentBorder: 'color-mix(in srgb, var(--color-verb) 30%, transparent)',
    variant: 'oral',
  },
  'speak-repeat': {
    title: 'Fale e repita',
    instruction: 'Grave sua voz imitando a frase.',
    icon: Mic,
    accent: 'var(--color-vocab)',
    accentBg: 'color-mix(in srgb, var(--color-vocab) 10%, transparent)',
    accentBorder: 'color-mix(in srgb, var(--color-vocab) 30%, transparent)',
    variant: 'oral',
  },
  'error-correction': {
    title: 'Corrija o erro',
    instruction: 'Encontre e conserte o erro na frase.',
    icon: Type,
    accent: 'var(--color-error)',
    accentBg: 'var(--color-error-bg)',
    accentBorder: 'color-mix(in srgb, var(--color-error) 30%, transparent)',
    variant: 'trap',
  },
  'social-roleplay': {
    title: 'Diálogo real',
    instruction: 'Como você responderia nesta situação?',
    icon: MessageCircle,
    accent: 'var(--color-info)',
    accentBg: 'color-mix(in srgb, var(--color-info) 10%, transparent)',
    accentBorder: 'color-mix(in srgb, var(--color-info) 30%, transparent)',
    variant: 'dialogue',
  },
  'scrambled-conversation': {
    title: 'Ordem do diálogo',
    instruction: 'Escolha só a fala que vem agora.',
    icon: Shuffle,
    accent: 'var(--color-verb)',
    accentBg: 'color-mix(in srgb, var(--color-verb) 10%, transparent)',
    accentBorder: 'color-mix(in srgb, var(--color-verb) 30%, transparent)',
    variant: 'dialogue',
  },
  'interactive-subtitles': {
    title: 'Legendas interativas',
    instruction: 'Ouça a frase e toque no erro da legenda.',
    icon: Subtitles,
    accent: 'var(--color-highlight)',
    accentBg: 'var(--color-warning-bg)',
    accentBorder: 'var(--color-warning-border)',
    variant: 'scan',
  },
  'logic-connectors': {
    title: 'Conectores lógicos',
    instruction: 'Qual ligação faz sentido entre as partes?',
    icon: Link2,
    accent: 'var(--color-info)',
    accentBg: 'color-mix(in srgb, var(--color-info) 10%, transparent)',
    accentBorder: 'color-mix(in srgb, var(--color-info) 30%, transparent)',
    variant: 'link',
  },
  'grammar-trap': {
    title: 'Radar de erro',
    instruction: 'Qual frase está gramaticalmente correta?',
    icon: ShieldAlert,
    accent: 'var(--color-verb)',
    accentBg: 'var(--color-verb-bg)',
    accentBorder: 'color-mix(in srgb, var(--color-verb) 35%, transparent)',
    variant: 'trap',
  },
  'minimal-pair': {
    title: 'Par mínimo',
    instruction: 'Ouça os dois sons e escolha o certo.',
    icon: Ear,
    accent: 'var(--color-vocab)',
    accentBg: 'var(--color-vocab-bg)',
    accentBorder: 'color-mix(in srgb, var(--color-vocab) 35%, transparent)',
    variant: 'oral',
  },
  'minimal-pair-production': {
    title: 'Par mínimo falado',
    instruction: 'Ouça os dois sons e fale a palavra certa.',
    icon: Mic,
    accent: 'var(--color-vocab)',
    accentBg: 'var(--color-vocab-bg)',
    accentBorder: 'color-mix(in srgb, var(--color-vocab) 35%, transparent)',
    variant: 'oral',
  },
  'conjugation-speed': {
    title: 'Conjugação rápida',
    instruction: 'Escolha a forma verbal correta.',
    icon: Zap,
    accent: 'var(--color-verb)',
    accentBg: 'var(--color-verb-bg)',
    accentBorder: 'color-mix(in srgb, var(--color-verb) 35%, transparent)',
    variant: 'speed',
  },
  'listen-and-respond': {
    title: 'Ouça e responda',
    instruction: 'Ouça o interlocutor e responda em voz alta.',
    icon: Mic,
    accent: 'var(--color-vocab)',
    accentBg: 'color-mix(in srgb, var(--color-vocab) 10%, transparent)',
    accentBorder: 'color-mix(in srgb, var(--color-vocab) 30%, transparent)',
    variant: 'oral',
  },
  'free-roleplay': {
    title: 'Roleplay livre',
    instruction: 'Responda como você falaria na situação.',
    icon: MessageCircle,
    accent: 'var(--color-info)',
    accentBg: 'color-mix(in srgb, var(--color-info) 10%, transparent)',
    accentBorder: 'color-mix(in srgb, var(--color-info) 30%, transparent)',
    variant: 'dialogue',
  },
  'micro-message': {
    title: 'Mensagem rápida',
    instruction: 'Escreva uma resposta curta e natural.',
    icon: PenLine,
    accent: 'var(--color-success)',
    accentBg: 'color-mix(in srgb, var(--color-success) 12%, transparent)',
    accentBorder: 'color-mix(in srgb, var(--color-success) 35%, transparent)',
    variant: 'produce',
  },
  paraphrase: {
    title: 'Parafraseie',
    instruction: 'Reescreva com o mesmo sentido, palavras diferentes.',
    icon: RefreshCw,
    accent: 'var(--color-verb)',
    accentBg: 'color-mix(in srgb, var(--color-verb) 10%, transparent)',
    accentBorder: 'color-mix(in srgb, var(--color-verb) 35%, transparent)',
    variant: 'produce',
  },
  'fill-gap-production': {
    title: 'Complete (produção)',
    instruction: 'Escreva a palavra que completa a frase.',
    icon: PenLine,
    accent: 'var(--color-vocab)',
    accentBg: 'var(--color-vocab-bg)',
    accentBorder: 'color-mix(in srgb, var(--color-vocab) 35%, transparent)',
    variant: 'produce',
  },
  shadowing: {
    title: 'Shadowing',
    instruction: 'Ouça e fale junto com o áudio.',
    icon: Volume2,
    accent: 'var(--color-info)',
    accentBg: 'color-mix(in srgb, var(--color-info) 10%, transparent)',
    accentBorder: 'color-mix(in srgb, var(--color-info) 30%, transparent)',
    variant: 'oral',
  },
  'translation-with-constraint': {
    title: 'Traduza com restrição',
    instruction: 'Traduza incluindo a expressão obrigatória.',
    icon: Link2,
    accent: 'var(--color-verb)',
    accentBg: 'color-mix(in srgb, var(--color-verb) 10%, transparent)',
    accentBorder: 'color-mix(in srgb, var(--color-verb) 35%, transparent)',
    variant: 'produce',
  },
  'voicemail-dictation': {
    title: 'Correio de voz',
    instruction: 'Ouça e resuma os pontos principais em português.',
    icon: Voicemail,
    accent: 'var(--color-info)',
    accentBg: 'color-mix(in srgb, var(--color-info) 10%, transparent)',
    accentBorder: 'color-mix(in srgb, var(--color-info) 30%, transparent)',
    variant: 'produce',
  },
  'inference-tone': {
    title: 'Tom da fala',
    instruction: 'Ouça os dois áudios e identifique o tom.',
    icon: AudioLines,
    accent: 'var(--color-verb)',
    accentBg: 'color-mix(in srgb, var(--color-verb) 10%, transparent)',
    accentBorder: 'color-mix(in srgb, var(--color-verb) 30%, transparent)',
    variant: 'oral',
  },
  'connected-speech': {
    title: 'Fala conectada',
    instruction: 'Ouça a frase e escreva o que ouviu, prestando atenção à ligação.',
    icon: Waves,
    accent: 'var(--color-success)',
    accentBg: 'color-mix(in srgb, var(--color-success) 10%, transparent)',
    accentBorder: 'color-mix(in srgb, var(--color-success) 30%, transparent)',
    variant: 'produce',
  },
  'story-continuation': {
    title: 'Continue a história',
    instruction: 'Escreva a próxima parte da história de forma coerente.',
    icon: BookOpen,
    accent: 'var(--color-warning)',
    accentBg: 'color-mix(in srgb, var(--color-warning) 10%, transparent)',
    accentBorder: 'color-mix(in srgb, var(--color-warning) 35%, transparent)',
    variant: 'dialogue',
  },
  'spot-the-register': {
    title: 'Registro errado',
    instruction: 'Reescreva a fala destacada com o registro adequado.',
    icon: UserCog,
    accent: 'var(--color-verb)',
    accentBg: 'color-mix(in srgb, var(--color-verb) 10%, transparent)',
    accentBorder: 'color-mix(in srgb, var(--color-verb) 35%, transparent)',
    variant: 'dialogue',
  },
  'prompted-monologue': {
    title: 'Mini-monólogo',
    instruction: 'Fale duas ou três frases sobre o tema.',
    icon: Podcast,
    accent: 'var(--color-vocab)',
    accentBg: 'color-mix(in srgb, var(--color-vocab) 10%, transparent)',
    accentBorder: 'color-mix(in srgb, var(--color-vocab) 30%, transparent)',
    variant: 'oral',
  },
};

export function getExerciseTypeMeta(type: ExerciseType): ExerciseTypeMeta {
  return EXERCISE_TYPE_META[type];
}

export interface ExerciseMetaContext {
  language?: SupportedLanguage;
  level?: ProficiencyLevel;
  immersionMode?: ImmersionMode;
}

export function getExerciseTypeMetaWithContext(
  type: ExerciseType,
  ctx: ExerciseMetaContext = {},
): ExerciseTypeMeta {
  const base = EXERCISE_TYPE_META[type];
  const { language, level, immersionMode = 'auto' } = ctx;
  if (!language || !level) return base;
  if (!shouldUseTargetLanguageInstructions(language, level, immersionMode)) return base;

  const targetInstruction = EXERCISE_INSTRUCTIONS_TARGET[type]?.[language];
  if (!targetInstruction) return base;

  return { ...base, instruction: targetInstruction };
}

/** Decorative pattern per shell variant (CSS background) */
export const SHELL_VARIANT_STYLES: Record<
  ExerciseShellVariant,
  { bodyClass: string; pattern?: string }
> = {
  prompt: {
    bodyClass: 'rounded-2xl border border-dashed',
    pattern: 'radial-gradient(circle at 100% 0%, color-mix(in srgb, var(--color-vocab) 6%, transparent) 0%, transparent 45%)',
  },
  build: {
    bodyClass: 'rounded-2xl border-2 border-dotted',
    pattern: 'repeating-linear-gradient(90deg, transparent, transparent 12px, color-mix(in srgb, var(--color-primary) 3%, transparent) 12px, color-mix(in srgb, var(--color-primary) 3%, transparent) 24px)',
  },
  produce: {
    bodyClass: 'rounded-2xl border',
    pattern: 'linear-gradient(135deg, color-mix(in srgb, var(--color-success) 5%, transparent) 0%, transparent 60%)',
  },
  oral: {
    bodyClass: 'rounded-[1.25rem] border',
    pattern: 'radial-gradient(ellipse at 50% 0%, color-mix(in srgb, var(--color-vocab) 8%, transparent) 0%, transparent 55%)',
  },
  dialogue: {
    bodyClass: 'rounded-2xl border',
    pattern: 'radial-gradient(circle at 0% 100%, color-mix(in srgb, var(--color-info) 7%, transparent) 0%, transparent 50%)',
  },
  trap: {
    bodyClass: 'rounded-2xl border-l-4',
    pattern: 'linear-gradient(90deg, color-mix(in srgb, var(--color-verb) 6%, transparent) 0%, transparent 40%)',
  },
  scan: {
    bodyClass: 'rounded-xl border',
    pattern: 'repeating-linear-gradient(0deg, transparent, transparent 3px, color-mix(in srgb, var(--color-highlight) 4%, transparent) 3px, color-mix(in srgb, var(--color-highlight) 4%, transparent) 4px)',
  },
  link: {
    bodyClass: 'rounded-2xl border',
    pattern: 'radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--color-info) 6%, transparent) 0%, transparent 70%)',
  },
  visual: {
    bodyClass: 'rounded-2xl border-2',
    pattern: 'radial-gradient(circle at 80% 20%, color-mix(in srgb, var(--color-highlight) 10%, transparent) 0%, transparent 40%)',
  },
  speed: {
    bodyClass: 'rounded-2xl border',
    pattern: 'linear-gradient(180deg, color-mix(in srgb, var(--color-verb) 8%, transparent) 0%, transparent 30%)',
  },
};
