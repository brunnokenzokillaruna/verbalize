import type { ReactNode } from 'react';
import { BookUser, GraduationCap, Settings } from 'lucide-react';

export type ProfileTab = 'overview' | 'learning' | 'account';

type ProfileTabNavProps = {
  activeTab: ProfileTab;
  mistakeCount?: number;
  onTabChange: (tab: ProfileTab) => void;
};

export function ProfileTabNav({
  activeTab,
  mistakeCount = 0,
  onTabChange,
}: ProfileTabNavProps) {
  const tabs: {
    key: ProfileTab;
    label: string;
    icon: ReactNode;
    badge?: number;
  }[] = [
    { key: 'overview', label: 'Passaporte', icon: <BookUser size={14} /> },
    {
      key: 'learning',
      label: 'Aprendizado',
      icon: <GraduationCap size={14} />,
    },
    { key: 'account', label: 'Conta', icon: <Settings size={14} /> },
  ];

  return (
    <nav
      className="relative flex rounded-xl p-1 border border-border"
      style={{ backgroundColor: 'var(--color-bg)' }}
      role="tablist"
      aria-label="Seções do perfil"
    >
      {/* The raised tab slides to the selected section */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-1 left-1 rounded-lg border border-border bg-surface shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)]"
        style={{
          width: `calc((100% - 0.5rem) / ${tabs.length})`,
          transform: `translateX(${Math.max(0, tabs.findIndex((t) => t.key === activeTab)) * 100}%)`,
        }}
      />
      {tabs.map(({ key, label, icon }) => {
        const isActive = activeTab === key;
        const showMistakeBadge = key === 'overview' && mistakeCount > 0;

        return (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onTabChange(key)}
            className={`relative z-[1] flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-all active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              isActive
                ? 'text-text-primary'
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            {icon}
            <span className="truncate">{label}</span>
            {showMistakeBadge && (
              <span
                className="rounded-full px-1.5 py-0.5 text-[10px] font-extrabold leading-none"
                style={{
                  backgroundColor: isActive ? 'var(--color-error-bg)' : 'var(--color-surface-raised)',
                  color: 'var(--color-error)',
                }}
              >
                {mistakeCount}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
