'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { Logo } from '@/components/ui/Logo';
import { NAV_CSS, NAV_ITEMS, isNavItemActive, navCoverVars } from '@/components/ui/navConfig';

// Hide on lesson page — focused experience, no nav distractions
const HIDDEN_ON = ['/lesson'];

const LANGUAGE_NAMES = { fr: 'Francês', en: 'Inglês' } as const;

export function SidebarNav() {
  const pathname = usePathname();
  const { user, profile } = useAuthStore();
  const isAdmin = user?.email === 'admin@gmail.com';

  if (HIDDEN_ON.some((p) => pathname.startsWith(p))) return null;

  const visibleItems = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);
  const language = profile?.currentTargetLanguage ?? 'fr';
  const firstName = (profile?.name?.split(' ')[0] ?? '').toUpperCase().replace(/[^A-Z]/g, '');
  const mrz = `P<VRB<${language.toUpperCase()}<${firstName}`.padEnd(26, '<').slice(0, 26);

  return (
    <aside
      className="vz-leather relative hidden md:flex md:flex-col w-60 shrink-0 sticky top-0 h-screen overflow-y-auto"
      style={navCoverVars(language)}
    >
      <style dangerouslySetInnerHTML={{ __html: NAV_CSS + SIDEBAR_CSS }} />
      <span className="vz-leather-rule inset-2 rounded-[14px]" aria-hidden="true" />

      {/* Brand, stamped on the cover */}
      <Link
        href="/dashboard"
        className="vz-nav-brand relative mx-5 mt-8 mb-2 flex flex-col items-center gap-3 rounded-2xl pb-5 text-center"
      >
        <span className="vz-brand-emblem relative grid h-14 w-14 place-items-center rounded-full">
          <span className="block h-10 w-10 overflow-hidden rounded-xl select-none">
            <Logo size={40} />
          </span>
        </span>
        <span>
          <span className="vz-foil block font-display text-[26px] font-bold leading-none tracking-tight">
            Verbalize
          </span>
          <span className="mt-2 block text-[9.5px] font-extrabold uppercase tracking-[0.28em] text-[color:var(--nav-text)]">
            Passaporte de idiomas
          </span>
        </span>
      </Link>

      <div className="vz-nav-divider mx-7 mb-4" aria-hidden="true">
        <span />
      </div>

      {/* Nav items */}
      <nav aria-label="Navegação lateral" className="relative flex-1 px-[22px] flex flex-col gap-1">
        {visibleItems.map(({ href, label, Icon }) => {
          const isActive = isNavItemActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? 'page' : undefined}
              className="vz-nav-link flex items-center gap-3 px-3.5 py-2.5 min-h-[46px] rounded-xl"
            >
              <Icon size={19} strokeWidth={isActive ? 2.3 : 1.8} className="vz-nav-icon shrink-0" />
              <span className={`text-[14px] ${isActive ? 'font-bold' : 'font-medium'}`}>{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Machine-readable zone, as printed at the foot of a passport page */}
      <footer className="relative mx-[26px] mb-6 mt-6 border-t border-[color:color-mix(in_srgb,var(--nav-foil)_22%,transparent)] pt-4">
        <p className="text-[9.5px] font-extrabold uppercase tracking-[0.22em] text-[color:var(--nav-text)]">
          Estudando {LANGUAGE_NAMES[language]}
        </p>
        <p className="vz-mrz mt-2" aria-hidden="true">
          {mrz}
          <br />
          {'<<VERBALIZE<<<<<<<<<<<<<<<'.slice(0, 26)}
        </p>
      </footer>
    </aside>
  );
}

const SIDEBAR_CSS = `
.vz-nav-brand:focus-visible { outline: 2px solid var(--nav-foil); outline-offset: 4px; }
.vz-brand-emblem {
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--nav-foil) 55%, transparent),
              0 0 0 4px color-mix(in srgb, var(--nav-foil) 10%, transparent),
              0 0 0 5px color-mix(in srgb, var(--nav-foil) 30%, transparent);
  background: color-mix(in srgb, var(--color-shadow) 12%, transparent);
}
.vz-nav-divider { position: relative; height: 9px; }
.vz-nav-divider::before {
  content: ''; position: absolute; left: 0; right: 0; top: 4px; height: 1px;
  background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--nav-foil) 45%, transparent), transparent);
}
.vz-nav-divider span {
  position: absolute; left: 50%; top: 0; width: 9px; height: 9px; transform: translateX(-50%) rotate(45deg);
  border: 1px solid color-mix(in srgb, var(--nav-foil) 60%, transparent); background: var(--nav-cover-deep);
}
.vz-mrz {
  font-family: ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace;
  font-size: 10px; line-height: 1.5; letter-spacing: 0.06em; white-space: nowrap; overflow: hidden;
  color: color-mix(in srgb, var(--nav-foil) 45%, transparent);
}
`;
