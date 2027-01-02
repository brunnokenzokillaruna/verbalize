'use client';

import type { CSSProperties } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useGrammarPreview, useGrammarPreviewSync } from '@/components/grammar/useGrammarPreview';
import { ADMIN_EMAIL } from '@/components/profile/constants';
import { NavIcon } from '@/components/ui/NavIcon';
import { NAV_CSS, NAV_ITEMS, isNavItemActive, navCoverVars } from '@/components/ui/navConfig';

// Pages where the bottom nav should be hidden
const HIDDEN_ON = ['/lesson', '/review', '/music', '/podcast'];

/** Mobile navigation: a floating leather dock in the colour of the current passport. */
export function BottomNav() {
  const pathname = usePathname();
  const { user, profile } = useAuthStore();
  const grammarPreview = useGrammarPreview();
  useGrammarPreviewSync();

  // Hide on lesson page (CheckButton occupies the bottom)
  if (HIDDEN_ON.some((p) => pathname.startsWith(p))) return null;

  const isAdmin = user?.email === ADMIN_EMAIL;
  // Lab UI stays on the sidebar: four tabs is what a phone shows at a good size.
  const items = NAV_ITEMS.filter((item) => !item.adminOnly || (item.href === '/grammar' && (isAdmin || grammarPreview)));
  const activeIndex = items.findIndex((item) => isNavItemActive(pathname, item.href));

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 z-30 mx-auto w-[calc(100%-20px)] max-w-[520px] md:hidden"
      style={{ bottom: 'calc(10px + env(safe-area-inset-bottom, 0px))' }}
    >
      <style dangerouslySetInnerHTML={{ __html: NAV_CSS + DOCK_CSS }} />
      <div
        className="vz-leather vz-dock relative flex items-stretch gap-1 rounded-[22px] p-1.5"
        style={navCoverVars(profile?.currentTargetLanguage)}
      >
        <span className="vz-leather-rule inset-[3px] rounded-[19px]" aria-hidden="true" />
        {/* The paper tab that slides under the current page */}
        {activeIndex >= 0 && (
          <span
            className="vz-dock-pill"
            aria-hidden="true"
            style={{ '--i': activeIndex, '--n': items.length } as CSSProperties}
          />
        )}
        {items.map((item) => {
          const { href, label } = item;
          const isActive = isNavItemActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? 'page' : undefined}
              className="vz-nav-link relative flex min-w-0 flex-1 flex-col items-center justify-center gap-[5px] rounded-[16px] py-1.5 min-h-[57px]"
            >
              <NavIcon item={item} size={29} />
              <span className={`max-w-full truncate text-[13px] leading-none ${isActive ? 'font-bold' : 'font-semibold'}`}>
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

const DOCK_CSS = `
.vz-dock { box-shadow: 0 14px 30px -12px color-mix(in srgb, var(--color-shadow) 55%, transparent), 0 3px 0 var(--nav-cover-deep); }
.vz-dock-pill {
  --pad: 6px; --gap: 4px;
  position: absolute; top: var(--pad); bottom: var(--pad); left: var(--pad);
  width: calc((100% - 2 * var(--pad) - (var(--n) - 1) * var(--gap)) / var(--n));
  transform: translateX(calc(var(--i) * (100% + var(--gap))));
  border-radius: 16px; background-color: var(--nav-paper);
  box-shadow: 0 6px 14px -8px color-mix(in srgb, var(--color-shadow) 60%, transparent), inset 0 -2px 0 color-mix(in srgb, var(--color-shadow) 6%, transparent);
  transition: transform 420ms cubic-bezier(0.34, 1.4, 0.64, 1);
  pointer-events: none;
}
.vz-dock .vz-nav-link { z-index: 1; }
.vz-dock .vz-nav-link[aria-current='page'] { background-color: transparent; box-shadow: none; }
@media (prefers-reduced-motion: reduce) { .vz-dock-pill { transition: none; } }
`;
