'use client';

import type { CSSProperties } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useSignOut } from '@/hooks/useSignOut';
import { Logo } from '@/components/ui/Logo';
import { NavIcon } from '@/components/ui/NavIcon';
import { NAV_CSS, NAV_ITEMS, isNavItemActive, navCoverVars } from '@/components/ui/navConfig';

// Hide on lesson page — focused experience, no nav distractions
const HIDDEN_ON = ['/lesson', '/music'];

const LANGUAGE_NAMES = { fr: 'francês', en: 'inglês' } as const;

export function SidebarNav() {
  const pathname = usePathname();
  const { user, profile } = useAuthStore();
  const { signOut, signingOut } = useSignOut();
  const isAdmin = user?.email === 'admin@gmail.com';

  if (HIDDEN_ON.some((p) => pathname.startsWith(p))) return null;

  const visibleItems = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);
  const activeIndex = visibleItems.findIndex((item) => isNavItemActive(pathname, item.href));
  const language = profile?.currentTargetLanguage ?? 'fr';
  const firstName = profile?.name?.split(' ')[0];

  return (
    <aside
      className="vz-leather vz-side sticky top-0 hidden h-screen w-60 shrink-0 overflow-y-auto md:flex md:flex-col"
      style={navCoverVars(language)}
    >
      <style dangerouslySetInnerHTML={{ __html: NAV_CSS + SIDEBAR_CSS }} />

      <Link href="/dashboard" className="vz-nav-brand mx-4 mt-6 flex items-center gap-3 rounded-2xl p-2">
        <span className="vz-brand-emblem grid h-12 w-12 shrink-0 place-items-center rounded-full">
          <Logo variant="paper" size={38} alt="" className="select-none" />
        </span>
        <span className="font-display text-[25px] leading-none font-bold tracking-tight">Verbalize</span>
      </Link>

      <nav aria-label="Navegação lateral" className="vz-side-list relative mx-4 mt-8 flex flex-col">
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
              className="vz-nav-link relative flex items-center gap-3 rounded-2xl px-3"
            >
              <NavIcon item={item} size={34} />
              <span className="text-[16px] font-semibold">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <footer className="vz-side-foot mx-4 mt-auto mb-5 flex flex-col gap-1 pt-4">
        <p className="px-3 pb-1 leading-snug">
          {firstName && <span className="block truncate text-[16px] font-bold">{firstName}</span>}
          <span className="text-[14px] opacity-85">Aprendendo {LANGUAGE_NAMES[language]}</span>
        </p>
        <button type="button" onClick={signOut} disabled={signingOut} className="vz-side-out">
          <LogOut size={19} strokeWidth={2.2} aria-hidden="true" />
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
.vz-nav-brand:focus-visible, .vz-side-out:focus-visible { outline: 3px solid var(--nav-foil); outline-offset: 2px; }
.vz-brand-emblem { background: var(--color-creme-50); box-shadow: 0 0 0 2px var(--nav-foil), 0 5px 12px -4px color-mix(in srgb, var(--color-shadow) 60%, transparent); }
.vz-side-list { --row: 54px; --gap: 6px; gap: var(--gap); }
.vz-side-list .vz-nav-link { height: var(--row); }
.vz-side-list .vz-nav-link[aria-current='page'] { background: transparent; box-shadow: none; }
.vz-side-tab {
  position: absolute; inset: 0 0 auto; height: var(--row); border-radius: 16px; background: var(--nav-paper);
  box-shadow: 0 3px 0 var(--color-creme-300), 0 10px 18px -8px color-mix(in srgb, var(--color-shadow) 65%, transparent);
  transform: translateY(calc(var(--i) * (var(--row) + var(--gap)))); transition: transform 320ms cubic-bezier(0.32, 0.72, 0, 1);
}
.vz-side-foot { border-top: 1.5px solid color-mix(in srgb, var(--color-creme-100) 22%, transparent); }
.vz-side-out {
  display: flex; align-items: center; gap: 12px; min-height: 46px; padding: 0 14px; border-radius: 14px; cursor: pointer;
  font-size: 15.5px; font-weight: 600; transition: background-color 150ms ease, transform 140ms cubic-bezier(0.23, 1, 0.32, 1);
}
.vz-side-out svg { transition: transform 180ms cubic-bezier(0.23, 1, 0.32, 1); }
.vz-side-out:active { transform: scale(0.97); }
.vz-side-out:disabled { opacity: 0.6; cursor: wait; }
@media (hover: hover) and (pointer: fine) {
  .vz-side-out:hover { background: color-mix(in srgb, var(--color-light) 10%, transparent); }
  .vz-side-out:hover svg { transform: translateX(3px); }
}
@media (prefers-reduced-motion: reduce) { .vz-side-tab, .vz-side-out, .vz-side-out svg { transition: none; } }
`;
