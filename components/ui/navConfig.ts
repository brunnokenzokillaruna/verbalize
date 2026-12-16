import type { CSSProperties } from 'react';
import { Beaker, BookMarked, BookOpen, Headphones, Home, User, type LucideIcon } from 'lucide-react';
import { PASSPORT_COVERS } from '@/components/dashboard/passportCovers';
import type { SupportedLanguage } from '@/types';

export type NavItem = { href: string; label: string; Icon: LucideIcon; adminOnly?: boolean };

export const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', label: 'Início', Icon: Home },
  { href: '/roleplay', label: 'Conversar', Icon: Headphones },
  { href: '/vocabulary', label: 'Vocabulário', Icon: BookOpen },
  { href: '/verbs', label: 'Verbos', Icon: BookMarked },
  { href: '/profile', label: 'Perfil', Icon: User },
  { href: '/test-ui', label: 'Lab UI', Icon: Beaker, adminOnly: true },
];

export function isNavItemActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** CSS variables that dress the navigation in the current passport's leather. */
export function navCoverVars(language: SupportedLanguage | undefined): CSSProperties {
  const cover = PASSPORT_COVERS[language ?? 'fr'] ?? PASSPORT_COVERS.fr;
  return {
    '--nav-cover': cover.cover,
    '--nav-cover-deep': cover.coverDeep,
    '--nav-foil': cover.foil,
  } as CSSProperties;
}

/** Shared look of the leather navigation (sidebar and mobile dock). */
export const NAV_CSS = `
.vz-leather {
  --nav-paper: #F5EEDC;
  --nav-ink: var(--nav-cover);
  --nav-text: rgba(243, 231, 195, 0.78);
  --nav-text-strong: #F3E7C3;
  background-color: var(--nav-cover);
  background-image:
    radial-gradient(120% 70% at 0% 0%, rgba(255,255,255,0.09), transparent 60%),
    repeating-radial-gradient(circle at 30% 20%, rgba(0,0,0,0.05) 0 1px, transparent 1px 3px),
    linear-gradient(165deg, var(--nav-cover) 0%, var(--nav-cover-deep) 100%);
  color: var(--nav-text);
  transition: background-color 400ms;
}
.dark .vz-leather { --nav-paper: #1D2331; --nav-ink: #EFE8D6; }
/* Embossed gold rule, like the border stamped on a passport cover */
.vz-leather-rule {
  position: absolute; pointer-events: none; border-radius: inherit;
  border: 1px solid color-mix(in srgb, var(--nav-foil) 38%, transparent);
  box-shadow: inset 0 0 0 3px transparent, inset 0 0 0 4px color-mix(in srgb, var(--nav-foil) 16%, transparent);
}
.vz-foil {
  background: linear-gradient(100deg, #B8912E 0%, #F1DC97 38%, #C9A240 60%, #EBD38A 100%);
  -webkit-background-clip: text; background-clip: text; color: transparent;
}
.vz-nav-link { color: var(--nav-text); transition: background-color 150ms, color 150ms, transform 120ms; }
.vz-nav-link:hover { color: var(--nav-text-strong); background-color: rgba(255,255,255,0.07); }
.vz-nav-link:active { transform: scale(0.97); }
.vz-nav-link:focus-visible { outline: 2px solid var(--nav-foil); outline-offset: 2px; }
.vz-nav-link .vz-nav-icon { color: color-mix(in srgb, var(--nav-foil) 85%, white); opacity: 0.85; }
.vz-nav-link[aria-current='page'] {
  background-color: var(--nav-paper); color: var(--nav-ink);
  box-shadow: 0 6px 14px -8px rgba(0,0,0,0.6), inset 0 -2px 0 rgba(0,0,0,0.06);
}
.vz-nav-link[aria-current='page'] .vz-nav-icon { color: var(--nav-ink); opacity: 1; }
@media (prefers-reduced-motion: reduce) {
  .vz-leather, .vz-nav-link { transition: none; }
}
`;
