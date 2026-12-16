'use client';

import type { ReactNode } from 'react';
import { Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { SectionLabel } from '@/components/profile/SectionLabel';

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
          className="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200"
          style={{ transform: checked ? 'translateX(20px)' : 'translateX(0)' }}
        />
      </span>
    </button>
  );
}

/** App preferences that used to live in the dashboard's profile drawer. */
export function ProfilePreferencesSection() {
  const { theme, toggleTheme } = useTheme();
  const { isMuted, toggleMute } = useSoundEffects();
  const isDark = theme === 'dark';

  return (
    <section className="rounded-2xl border border-border bg-surface p-5 flex flex-col gap-2 animate-slide-up-spring">
      <SectionLabel>Preferências</SectionLabel>
      <p className="text-xs text-text-muted -mt-1 mb-1">Aparência e sons do app neste dispositivo.</p>

      <PreferenceSwitch
        icon={isDark ? <Moon size={16} className="text-primary" /> : <Sun size={16} className="text-amber-500" />}
        title="Tema escuro"
        description={isDark ? 'Ativado' : 'Desativado'}
        checked={isDark}
        onToggle={toggleTheme}
      />
      <PreferenceSwitch
        icon={isMuted ? <VolumeX size={16} className="text-text-muted" /> : <Volume2 size={16} className="text-primary" />}
        title="Efeitos sonoros"
        description={isMuted ? 'Desativados' : 'Ativados'}
        checked={!isMuted}
        onToggle={toggleMute}
      />
    </section>
  );
}
