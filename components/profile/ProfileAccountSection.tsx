'use client';

import { useTheme } from '@/components/ThemeProvider';
import { useSoundEffects } from '@/hooks/useSoundEffects';

type PreferenceSwitchProps = { title: string; description: string; checked: boolean; onToggle: () => void };

function PreferenceSwitch({ title, description, checked, onToggle }: PreferenceSwitchProps) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={onToggle} className="pf-row">
      <span className="min-w-0 flex-1">
        <span className="pf-row-main">{title}</span>
        <span className="pf-row-sub">{description}</span>
      </span>
      <span className="pf-switch" aria-hidden="true" />
    </button>
  );
}

type ProfileAccountSectionProps = {
  email: string;
  onLogout: () => void;
  onDelete: () => void;
};

/** This device's preferences (theme, sounds), sign-out and deleting the account. */
export function ProfileAccountSection({ email, onLogout, onDelete }: ProfileAccountSectionProps) {
  const { theme, toggleTheme } = useTheme();
  const { isMuted, volume, toggleMute, setVolume, play } = useSoundEffects();
  const volumePct = Math.round(volume * 100);

  return (
    <>
      <section className="pf-block" aria-labelledby="device-heading">
        <h2 id="device-heading" className="pf-title">
          Aparência e som
        </h2>
        <p className="pf-note">Vale só para este dispositivo.</p>
        <PreferenceSwitch
          title="Tema escuro"
          description="Mais confortável para estudar à noite."
          checked={theme === 'dark'}
          onToggle={toggleTheme}
        />
        <PreferenceSwitch
          title="Efeitos sonoros"
          description="Sons de acerto, erro e conclusão."
          checked={!isMuted}
          onToggle={toggleMute}
        />
        {!isMuted && (
          <label className="pf-row">
            <span className="pf-row-main">Volume</span>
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
              className="h-11 min-w-0 flex-1 cursor-pointer accent-[var(--color-oliva-500)]"
            />
            <span className="w-11 text-right text-[15px] tabular-nums">{volumePct}%</span>
          </label>
        )}
      </section>

      <section className="pf-block" aria-labelledby="account-heading">
        <h2 id="account-heading" className="pf-title">
          Sua conta
        </h2>
        <div className="pf-row">
          <span className="min-w-0 flex-1">
            <span className="pf-row-sub">Você entrou como</span>
            <span className="pf-row-main truncate">{email}</span>
          </span>
          <button type="button" onClick={onLogout} className="pf-btn is-quiet">
            Sair
          </button>
        </div>
        <div className="pf-row">
          <span className="min-w-0 flex-1">
            <span className="pf-row-main">Excluir conta</span>
            <span className="pf-row-sub">Apaga progresso, vocabulário e histórico para sempre.</span>
          </span>
          <button type="button" onClick={onDelete} className="pf-btn is-danger" aria-label="Excluir conta">
            Excluir
          </button>
        </div>
      </section>
    </>
  );
}
