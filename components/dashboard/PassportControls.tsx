'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Check, ChevronDown, Lock } from 'lucide-react';
import { LanguageFlag } from '@/components/LanguageFlag';
import { ALL_LEVELS } from '@/components/dashboard/constants';
import { PASSPORT_COVERS } from '@/components/dashboard/passportCovers';
import type { ProficiencyLevel, SupportedLanguage } from '@/types';

const LEVEL_NAMES: Record<ProficiencyLevel, string> = {
  A1: 'Iniciante',
  A2: 'Básico',
  B1: 'Intermediário',
  B2: 'Intermediário avançado',
  C1: 'Avançado',
  C2: 'Proficiente',
};

export type LevelStat = { total: number; done: number };

/** A wax seal with the level, ringed by how much of it is done. */
function LevelSeal({ level, stat }: { level: ProficiencyLevel; stat?: LevelStat }) {
  const done = stat && stat.total > 0 ? stat.done / stat.total : 0;
  return (
    <span className="pc-seal">
      <svg viewBox="0 0 44 44" aria-hidden="true">
        <circle cx="22" cy="22" r="20" className="pc-ring" />
        {done > 0 && (
          <circle
            cx="22"
            cy="22"
            r="20"
            pathLength="100"
            className="pc-ring-done"
            strokeDasharray={`${Math.max(4, done * 100)} 100`}
          />
        )}
      </svg>
      <span>{level}</span>
    </span>
  );
}

export type LevelMenuOption = {
  level: ProficiencyLevel;
  sub: ReactNode;
  stat?: LevelStat;
  trailing?: ReactNode;
  disabled?: boolean;
};

type LevelMenuProps = {
  level: ProficiencyLevel;
  options: LevelMenuOption[];
  /** Second line of the button. */
  buttonSub?: ReactNode;
  disabled?: boolean;
  onPick: (level: ProficiencyLevel) => void;
};

/** The level as a wax seal that opens the list of levels. */
export function LevelMenu({ level: viewLevel, options, buttonSub, disabled, onPick }: LevelMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const viewStat = options.find((o) => o.level === viewLevel)?.stat;

  useEffect(() => {
    if (!open) return;
    menuRef.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus({ preventScroll: true });
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [open]);

  function onMenuKey(e: React.KeyboardEvent) {
    if (e.key === 'Escape') {
      setOpen(false);
      buttonRef.current?.focus();
      return;
    }
    // Left and right would turn the passport's pages behind the menu.
    if (e.key.startsWith('Arrow')) e.stopPropagation();
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const items = [...(menuRef.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? [])];
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    items[(at + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        className="pc-btn pc-level"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Nível ${viewLevel}, ${LEVEL_NAMES[viewLevel]}. Trocar de nível`}
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
      >
        <LevelSeal level={viewLevel} stat={viewStat} />
        <span className="pc-text">
          <span className="pc-main">{LEVEL_NAMES[viewLevel]}</span>
          {buttonSub && <span className="pc-sub">{buttonSub}</span>}
        </span>
        <ChevronDown size={16} strokeWidth={2.8} aria-hidden="true" className="pc-chevron" />
      </button>

      {open && (
        <div ref={menuRef} role="menu" aria-label="Escolher nível" className="pc-menu" onKeyDown={onMenuKey}>
          {options.map(({ level, sub, stat, trailing, disabled: closed }) => (
            <button
              key={level}
              type="button"
              role="menuitemradio"
              aria-checked={level === viewLevel}
              disabled={closed}
              className="pc-option"
              onClick={() => {
                setOpen(false);
                buttonRef.current?.focus();
                onPick(level);
              }}
            >
              <LevelSeal level={level} stat={stat} />
              <span className="min-w-0 flex-1 text-left">
                <span className="pc-main">{LEVEL_NAMES[level]}</span>
                <span className="pc-sub">{sub}</span>
              </span>
              {trailing}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

type LevelPickerProps = {
  viewLevel: ProficiencyLevel;
  userLevel: ProficiencyLevel;
  stats: ReadonlyMap<ProficiencyLevel, LevelStat>;
  disabled: boolean;
  onPick: (level: ProficiencyLevel) => void;
};

/** The passport's levels, with how much of each one is done. */
export function LevelPicker({ viewLevel, userLevel, stats, disabled, onPick }: LevelPickerProps) {
  const viewStat = stats.get(viewLevel);
  const options = ALL_LEVELS.map((level): LevelMenuOption => {
    const stat = stats.get(level);
    const complete = !!stat && stat.done === stat.total;
    const locked = !!stat && !complete && stat.done === 0 && level !== userLevel;
    return {
      level,
      stat,
      disabled: !stat,
      sub: !stat ? (
        'Em breve'
      ) : complete ? (
        'Concluído'
      ) : stat.done > 0 ? (
        `${stat.done} de ${stat.total} lições`
      ) : locked ? (
        <>
          <Lock size={11} strokeWidth={2.8} aria-hidden="true" />
          Bloqueado
        </>
      ) : (
        `${stat.total} lições`
      ),
      trailing:
        level === userLevel ? (
          <LevelHere />
        ) : complete ? (
          <Check size={18} strokeWidth={3} aria-hidden="true" className="pc-done" />
        ) : null,
    };
  });
  return (
    <LevelMenu
      level={viewLevel}
      options={options}
      buttonSub={viewStat && `${viewStat.done} de ${viewStat.total} lições`}
      disabled={disabled}
      onPick={onPick}
    />
  );
}

/** Marks the learner's own level in the list. */
export function LevelHere() {
  return <span className="pc-here">Você está aqui</span>;
}

type LanguageButtonProps = {
  language: SupportedLanguage;
  langName: string;
  disabled: boolean;
  onClick: () => void;
};

/** The booklet in use, as a small cover. Opens the choice of passports. */
export function LanguageButton({ language, langName, disabled, onClick }: LanguageButtonProps) {
  const cover = PASSPORT_COVERS[language];
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="pc-btn pc-lang"
      aria-haspopup="dialog"
      aria-label={`Idioma: ${langName}. Trocar idioma`}
    >
      <span className="pc-cover" style={{ '--c': cover.cover, '--cd': cover.coverDeep } as CSSProperties}>
        <LanguageFlag language={language} size="xs" alt="" />
      </span>
      <span className="pc-text">
        <span className="pc-main">{langName}</span>
        <span className="pc-sub">Trocar idioma</span>
      </span>
      <ChevronDown size={16} strokeWidth={2.8} aria-hidden="true" className="pc-chevron" />
    </button>
  );
}

export const PASSPORT_CONTROLS_CSS = `
.pc-btn {
  display: flex; align-items: center; gap: 9px; height: 52px; padding: 0 12px 0 5px; border-radius: 16px; cursor: pointer;
  background: var(--pp-paper); color: var(--pp-ink); text-align: left;
  box-shadow: 0 3px 0 var(--pp-edge), 0 8px 18px -8px color-mix(in srgb, var(--color-shadow) 50%, transparent);
  transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 140ms cubic-bezier(0.23, 1, 0.32, 1);
}
.pc-btn:active:not(:disabled) { transform: translateY(3px); box-shadow: 0 0 0 var(--pp-edge), 0 3px 8px -4px color-mix(in srgb, var(--color-shadow) 50%, transparent); }
.pc-btn:disabled { opacity: 0.6; cursor: wait; }
.pc-btn:focus-visible, .pc-option:focus-visible { outline: 3px solid var(--color-ocre-400); outline-offset: 2px; }
.pc-text { display: flex; flex-direction: column; }
.pc-main { display: block; font-size: 14.5px; font-weight: 700; line-height: 1.2; white-space: nowrap; }
.pc-level .pc-main { max-width: 118px; overflow: hidden; text-overflow: ellipsis; }
.pc-sub { display: flex; align-items: center; gap: 4px; font-size: 12.5px; line-height: 1.3; color: var(--pp-ink-soft); white-space: nowrap; }
.pc-chevron { color: var(--pp-ink-soft); transition: transform 180ms cubic-bezier(0.23, 1, 0.32, 1); }
.pc-btn[aria-expanded='true'] .pc-chevron { transform: rotate(180deg); }

.pc-seal {
  position: relative; display: grid; place-items: center; width: 42px; height: 42px; flex-shrink: 0; border-radius: 9999px;
  font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 16px; font-weight: 800; color: var(--color-tinta-900);
}
.pc-seal::before { content: ''; position: absolute; inset: 5px; border-radius: inherit; background: var(--color-ocre-400); box-shadow: inset 0 -2px 0 color-mix(in srgb, var(--color-ocre-700) 55%, transparent); }
.pc-seal > span { position: relative; }
.pc-seal svg { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(-90deg); fill: none; stroke-width: 3; }
.pc-ring { stroke: var(--pp-line); }
.pc-ring-done { stroke: var(--pp-accent); stroke-linecap: round; transition: stroke-dasharray 500ms cubic-bezier(0.23, 1, 0.32, 1); }

.pc-lang { padding-left: 9px; }
.pc-cover {
  position: relative; display: grid; place-items: center; width: 29px; height: 38px; flex-shrink: 0; border-radius: 3px 6px 6px 3px;
  background: linear-gradient(150deg, var(--c), var(--cd));
  box-shadow: inset 3px 0 3px -2px color-mix(in srgb, var(--color-shadow) 55%, transparent), inset 0 0 0 1px color-mix(in srgb, var(--color-ocre-400) 45%, transparent), 2px 2px 0 var(--pp-edge);
  transform-origin: left center; transition: transform 220ms cubic-bezier(0.23, 1, 0.32, 1);
}
.pc-cover img { width: 17px; height: 17px; border-radius: 9999px; object-fit: cover; box-shadow: 0 0 0 1.5px var(--color-ocre-400); }

.pc-menu {
  position: absolute; z-index: 40; top: calc(100% + 10px); left: 0; width: min(300px, calc(100vw - 2.5rem)); padding: 6px; border-radius: 20px;
  background: var(--pp-paper); color: var(--pp-ink);
  box-shadow: 0 0 0 1px var(--pp-line), 0 24px 48px -14px color-mix(in srgb, var(--color-shadow) 55%, transparent);
  transform-origin: 26px top; animation: pc-menu-in 190ms cubic-bezier(0.23, 1, 0.32, 1) both;
}
@keyframes pc-menu-in { from { opacity: 0; transform: translateY(-4px) scale(0.95); } }
.pc-option { display: flex; width: 100%; align-items: center; gap: 11px; min-height: 54px; padding: 5px 12px 5px 6px; border-radius: 14px; cursor: pointer; transition: background-color 120ms ease; }
.pc-option[aria-checked='true'] { background: var(--pp-tint); }
.pc-option:disabled { opacity: 0.45; cursor: not-allowed; }
.pc-here { padding: 3px 9px; border-radius: 9999px; background: var(--pp-accent); color: var(--pp-paper); font-size: 12px; font-weight: 700; white-space: nowrap; }
.pc-done { color: var(--pp-accent); }
@media (hover: hover) and (pointer: fine) {
  .pc-option:hover:not(:disabled) { background: var(--pp-tint); }
  .pc-lang:hover .pc-cover { transform: perspective(160px) rotateY(-24deg); }
}
@container (max-width: 759px) {
  .pc-btn { height: 46px; padding-right: 9px; gap: 7px; border-radius: 14px; }
  .pc-btn .pc-sub, .pc-level .pc-text { display: none; }
  .pc-btn .pc-seal { width: 38px; height: 38px; font-size: 14.5px; }
  .pc-cover { width: 25px; height: 33px; }
  .pc-cover img { width: 15px; height: 15px; }
}
@media (prefers-reduced-motion: reduce) {
  .pc-btn, .pc-chevron, .pc-cover, .pc-ring-done { transition: none; }
  .pc-menu { animation-name: fade-in; }
}
`;
