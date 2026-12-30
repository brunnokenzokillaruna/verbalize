'use client';

import type { CSSProperties } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, LogOut } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useSignOut } from '@/hooks/useSignOut';
import { useGrammarPreview } from '@/components/grammar/useGrammarPreview';
import { ADMIN_EMAIL } from '@/components/profile/constants';
import { Logo } from '@/components/ui/Logo';
import { NavIcon } from '@/components/ui/NavIcon';
import { NAV_CSS, NAV_ITEMS, isNavItemActive, navCoverVars } from '@/components/ui/navConfig';

// Hide on lesson page — focused experience, no nav distractions
const HIDDEN_ON = ['/lesson', '/music', '/podcast'];

/** The profile opens from the learner's card at the bottom, not from the list. */
const PROFILE_HREF = '/profile';

const LANGUAGE_NAMES = { fr: 'francês', en: 'inglês' } as const;

export function SidebarNav() {
  const pathname = usePathname();
  const { user, profile } = useAuthStore();
  const grammarPreview = useGrammarPreview();
  const { signOut, signingOut } = useSignOut();
  const isAdmin = user?.email === ADMIN_EMAIL;

  if (HIDDEN_ON.some((p) => pathname.startsWith(p))) return null;

  const visibleItems = NAV_ITEMS.filter(
    (item) => item.href !== PROFILE_HREF && (!item.adminOnly || isAdmin || (item.href === '/grammar' && grammarPreview)),
  );
  const activeIndex = visibleItems.findIndex((item) => isNavItemActive(pathname, item.href));
  const language = profile?.currentTargetLanguage ?? 'fr';
  const firstName = profile?.name?.trim().split(/\s+/)[0] || 'Viajante';

  return (
    <aside
      className="vz-leather vz-side sticky top-0 hidden h-screen w-60 shrink-0 overflow-y-auto md:flex md:flex-col"
      style={navCoverVars(language)}
    >
      <style dangerouslySetInnerHTML={{ __html: NAV_CSS + SIDEBAR_CSS }} />

      <Link href="/dashboard" className="vz-nav-brand mx-4 mt-6 flex items-center gap-2.5 rounded-2xl p-2">
        <span className="vz-brand-emblem grid h-9 w-9 shrink-0 place-items-center rounded-full">
          <Logo variant="paper" size={28} alt="" className="select-none" />
        </span>
        <span className="font-display text-[20px] leading-none font-bold tracking-tight">Verbalize</span>
      </Link>

      <nav aria-label="Navegação lateral" className="vz-side-list relative mx-4 mt-6 flex flex-col">
        {/* The paper tab that slides to the current page */}
        {activeIndex >= 0 && (
          <span className="vz-side-tab" aria-hidden="true" style={{ '--i': activeIndex } as CSSProperties} />
        )}
        {visibleItems.map((item) => {
          const isActive = isNavItemActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? 'page' : undefined}
              className="vz-nav-link relative flex items-center gap-3 rounded-[14px] px-3.5"
            >
              <NavIcon item={item} size={24} />
              <span className="text-[15px] font-semibold">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <footer className="vz-side-foot mx-3 mt-auto mb-5 flex flex-col gap-1.5 pt-4">
        <Link
          href={PROFILE_HREF}
          aria-current={isNavItemActive(pathname, PROFILE_HREF) ? 'page' : undefined}
          aria-label={`Perfil de ${firstName}, aprendendo ${LANGUAGE_NAMES[language]}`}
          title="Abrir seu perfil"
          className="vz-side-me"
        >
          <span className="vz-side-photo" aria-hidden="true">
            {firstName[0]!.toUpperCase()}
          </span>
          <span className="min-w-0 flex-1 leading-snug">
            <span className="block truncate text-[15px] font-bold">{firstName}</span>
            <span className="block truncate text-[13px]">Aprendendo {LANGUAGE_NAMES[language]}</span>
          </span>
          <ChevronRight size={16} strokeWidth={2.2} aria-hidden="true" />
        </Link>
        <button type="button" onClick={signOut} disabled={signingOut} className="vz-side-out">
          <LogOut size={17} strokeWidth={2} aria-hidden="true" />
          {signingOut ? 'Saindo…' : 'Sair'}
        </button>
      </footer>
    </aside>
  );
}

const SIDEBAR_CSS = `
.vz-side { color: var(--color-creme-50); box-shadow: inset -10px 0 18px -14px color-mix(in srgb, var(--color-shadow) 80%, transparent); }
/* The stitching along the edge of the cover */
.vz-side::after {
  content: ''; position: absolute; top: 14px; bottom: 14px; right: 6px; width: 2px; pointer-events: none; opacity: 0.5;
  background: repeating-linear-gradient(180deg, var(--nav-foil) 0 9px, transparent 9px 16px);
}
.vz-nav-brand:focus-visible, .vz-side-me:focus-visible, .vz-side-out:focus-visible { outline: 3px solid var(--nav-foil); outline-offset: 2px; }
.vz-brand-emblem { background: var(--color-creme-50); box-shadow: 0 0 0 1.5px var(--nav-foil), 0 4px 10px -4px color-mix(in srgb, var(--color-shadow) 60%, transparent); }
.vz-side-list { --row: 46px; --gap: 4px; gap: var(--gap); }
.vz-side-list .vz-nav-link { height: var(--row); }
.vz-side-list .vz-nav-link[aria-current='page'] { background: transparent; box-shadow: none; }
.vz-side-tab {
  position: absolute; inset: 0 0 auto; height: var(--row); border-radius: 14px; background: var(--nav-paper);
  box-shadow: 0 3px 0 var(--color-creme-300), 0 10px 18px -8px color-mix(in srgb, var(--color-shadow) 65%, transparent);
  transform: translateY(calc(var(--i) * (var(--row) + var(--gap)))); transition: transform 320ms cubic-bezier(0.32, 0.72, 0, 1);
}
.vz-side-foot { border-top: 1.5px solid color-mix(in srgb, var(--color-creme-100) 22%, transparent); }
/* The learner's card: opens the profile, and turns to paper while it is open */
.vz-side-me {
  display: flex; align-items: center; gap: 10px; min-height: 56px; padding: 6px 8px 6px 10px; border-radius: 16px;
  background: color-mix(in srgb, var(--color-light) 11%, transparent);
  box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--color-creme-100) 26%, transparent);
  transition: background-color 150ms ease, transform 140ms cubic-bezier(0.23, 1, 0.32, 1);
}
.vz-side-me > svg { flex-shrink: 0; transition: transform 180ms cubic-bezier(0.23, 1, 0.32, 1); }
.vz-side-me:active { transform: scale(0.97); }
.vz-side-me[aria-current='page'] { background: var(--nav-paper); color: var(--nav-ink); box-shadow: 0 3px 0 var(--color-creme-300), 0 10px 18px -8px color-mix(in srgb, var(--color-shadow) 65%, transparent); }
.vz-side-photo {
  display: grid; place-items: center; flex-shrink: 0; width: 28px; height: 35px; border-radius: 5px; transform: rotate(-3deg);
  font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 15px; font-weight: 700; color: var(--color-creme-50);
  background: linear-gradient(160deg, var(--nav-cover), var(--nav-cover-deep));
  box-shadow: 0 0 0 2px var(--color-creme-50), 0 0 0 3px var(--color-creme-300), 0 4px 9px -3px color-mix(in srgb, var(--color-shadow) 60%, transparent);
}
.vz-side-out {
  display: flex; align-items: center; gap: 12px; min-height: 44px; padding: 0 14px; border-radius: 14px; cursor: pointer;
  font-size: 14.5px; font-weight: 600; transition: background-color 150ms ease, transform 140ms cubic-bezier(0.23, 1, 0.32, 1);
}
.vz-side-out svg { transition: transform 180ms cubic-bezier(0.23, 1, 0.32, 1); }
.vz-side-out:active { transform: scale(0.97); }
.vz-side-out:disabled { opacity: 0.6; cursor: wait; }
@media (hover: hover) and (pointer: fine) {
  .vz-side-me:not([aria-current]):hover { background: color-mix(in srgb, var(--color-light) 18%, transparent); }
  .vz-side-me:hover > svg { transform: translateX(3px); }
  .vz-side-out:hover { background: color-mix(in srgb, var(--color-light) 10%, transparent); }
  .vz-side-out:hover svg { transform: translateX(3px); }
}
@media (prefers-reduced-motion: reduce) { .vz-side-tab, .vz-side-me, .vz-side-me > svg, .vz-side-out, .vz-side-out svg { transition: none; } }
`;
