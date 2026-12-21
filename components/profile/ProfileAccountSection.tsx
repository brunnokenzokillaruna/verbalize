'use client';

import type { ReactNode } from 'react';
import { ChevronRight, LogOut, Mail, Moon, Sun, Trash2, Volume2, VolumeX } from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { SectionHeading } from '@/components/ui/SectionHeading';

function PreferenceSwitch({
  icon,
  title,
  description,
  checked,
  onToggle,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-left transition-all active:scale-[0.98] cursor-pointer border border-border bg-bg hover:bg-surface-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
        style={{ backgroundColor: 'var(--color-surface-raised)' }}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold text-sm text-text-primary">{title}</span>
        <span className="block text-xs text-text-muted mt-0.5">{description}</span>
      </span>
      <span
        aria-hidden="true"
        className="relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200"
        style={{ backgroundColor: checked ? 'var(--color-primary)' : 'var(--color-border-strong)' }}
      >
        <span
          className="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-light shadow transition-transform duration-200"
          style={{ transform: checked ? 'translateX(20px)' : 'translateX(0)' }}
        />
      </span>
    </button>
  );
}

type ProfileAccountSectionProps = {
  email: string;
  onLogout: () => void;
  onDelete: () => void;
};

/** Account e-mail, this device's preferences (theme, sounds), sign-out and the danger zone. */
export function ProfileAccountSection({ email, onLogout, onDelete }: ProfileAccountSectionProps) {
  const { theme, toggleTheme } = useTheme();
  const { isMuted, volume, toggleMute, setVolume, play } = useSoundEffects();
  const volumePct = Math.round(volume * 100);
  const isDark = theme === 'dark';

  return (
    <div className="flex flex-col gap-7 animate-slide-up-spring">
      <section className="flex flex-col gap-3" aria-labelledby="device-heading">
        <SectionHeading id="device-heading" title="Aparência e som" description="Vale só para este dispositivo." />
        <div className="rounded-2xl border border-border bg-surface p-3 sm:p-4 flex flex-col gap-2">
        <PreferenceSwitch
          icon={isDark ? <Moon size={16} className="text-primary" /> : <Sun size={16} className="text-warning" />}
          title="Tema escuro"
          description="Mais confortável para estudar à noite"
          checked={isDark}
          onToggle={toggleTheme}
        />
        <PreferenceSwitch
          icon={isMuted ? <VolumeX size={16} className="text-text-muted" /> : <Volume2 size={16} className="text-primary" />}
          title="Efeitos sonoros"
          description="Sons de acerto, erro e conclusão. Ficam mais baixos enquanto uma voz fala."
          checked={!isMuted}
          onToggle={toggleMute}
        />
        {!isMuted && (
          <label className="flex items-center gap-3 rounded-xl px-4 py-3 border border-border bg-bg">
            <span className="text-xs font-bold text-text-secondary shrink-0 w-14">Volume</span>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={volumePct}
              onChange={(e) => setVolume(Number(e.target.value) / 100)}
              // Preview the new level once the thumb is let go.
              onPointerUp={() => play('correct')}
              onKeyUp={() => play('tap')}
              aria-label="Volume dos efeitos sonoros"
              aria-valuetext={`${volumePct}%`}
              className="flex-1 accent-[var(--color-primary)] cursor-pointer"
            />
            <span className="text-xs tabular-nums text-text-muted w-9 text-right">{volumePct}%</span>
          </label>
        )}
        </div>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="account-heading">
        <SectionHeading id="account-heading" title="Conta" />
        <div className="rounded-2xl border border-border bg-surface p-3 sm:p-4 flex flex-col gap-2">
        <div className="flex items-center gap-3 rounded-xl px-4 py-3.5 border border-border bg-bg">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
            style={{ backgroundColor: 'var(--color-surface-raised)' }}
          >
            <Mail size={16} className="text-text-muted" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs text-text-muted">Conectado como</span>
            <span className="block font-bold text-sm text-text-primary truncate">{email}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-left transition-all active:scale-[0.98] cursor-pointer border border-border bg-bg hover:bg-surface-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
            style={{ backgroundColor: 'var(--color-surface-raised)' }}
          >
            <LogOut size={16} className="text-text-muted" />
          </span>
          <span className="flex-1 font-bold text-sm text-text-primary">Sair da conta</span>
          <ChevronRight size={16} className="text-text-muted" />
        </button>
        </div>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="danger-heading">
        <SectionHeading
          id="danger-heading"
          title="Excluir conta"
          description="Apaga progresso, vocabulário e histórico para sempre. Não dá para desfazer."
        />

        <button
          type="button"
          onClick={onDelete}
          className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-left transition-all active:scale-[0.98] cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'color-mix(in srgb, var(--color-error) 30%, transparent)',
          }}
        >
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
            style={{ backgroundColor: 'color-mix(in srgb, var(--color-error) 12%, transparent)' }}
          >
            <Trash2 size={16} className="text-error" />
          </span>
          <span className="flex-1 font-bold text-sm text-error">Excluir minha conta</span>
          <ChevronRight size={16} className="text-error opacity-60" />
        </button>
      </section>
    </div>
  );
}
