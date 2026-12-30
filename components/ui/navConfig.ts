import type { CSSProperties } from 'react';
import { Beaker, BookMarked, BookOpen, BookText, Headphones, Home, User, type LucideIcon } from 'lucide-react';
import { PASSPORT_COVERS } from '@/components/dashboard/passportCovers';
import type { SupportedLanguage } from '@/types';

export type NavItem = { href: string; label: string; Icon: LucideIcon; /** Painted icon in public/dashboard/selos, or the mascot. */ paint?: string; adminOnly?: boolean };

export const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', label: 'Início', Icon: Home, paint: 'miss' },
  { href: '/roleplay', label: 'Conversar', Icon: Headphones, paint: 'dial' },
  { href: '/vocabulary', label: 'Vocabulário', Icon: BookOpen, paint: 'voc' },
  { href: '/verbs', label: 'Verbos', Icon: BookMarked, paint: 'verb' },
  { href: '/profile', label: 'Perfil', Icon: User, paint: 'tuca' },
  // Only for the admin until the guide has enough subjects; then it goes after /vocabulary for everyone.
  { href: '/grammar', label: 'Gramática', Icon: BookText, paint: 'gram', adminOnly: true },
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
  --nav-paper: var(--color-creme-50);
  --nav-ink: var(--color-tinta-900);
  --nav-text: color-mix(in srgb, var(--color-creme-100) 88%, transparent);
  --nav-text-strong: var(--color-creme-50);
  background-color: var(--nav-cover);
  background-image:
    radial-gradient(120% 70% at 0% 0%, color-mix(in srgb, var(--color-light) 9%, transparent), transparent 60%),
    repeating-radial-gradient(circle at 30% 20%, color-mix(in srgb, var(--color-shadow) 5%, transparent) 0 1px, transparent 1px 3px),
    linear-gradient(165deg, var(--nav-cover) 0%, var(--nav-cover-deep) 100%);
  color: var(--nav-text);
  transition: background-color 400ms;
}
/* Embossed gold rule, like the border stamped on a passport cover */
.vz-leather-rule {
  position: absolute; pointer-events: none; border-radius: inherit;
  border: 1px solid color-mix(in srgb, var(--nav-foil) 38%, transparent);
  box-shadow: inset 0 0 0 3px transparent, inset 0 0 0 4px color-mix(in srgb, var(--nav-foil) 16%, transparent);
}
.vz-foil {
  background: linear-gradient(100deg, var(--color-gold-dark) 0%, var(--color-gold-light) 38%, var(--color-gold) 60%, var(--color-gold-light) 100%);
  -webkit-background-clip: text; background-clip: text; color: transparent;
}
.vz-nav-link { color: var(--nav-text); transition: background-color 150ms, color 150ms, transform 120ms; }
.vz-nav-link:hover { color: var(--nav-text-strong); background-color: color-mix(in srgb, var(--color-light) 7%, transparent); }
.vz-nav-link:active { transform: scale(0.97); }
.vz-nav-link:focus-visible { outline: 2px solid var(--nav-foil); outline-offset: 2px; }
.vz-nav-link .vz-nav-icon { color: color-mix(in srgb, var(--nav-foil) 85%, var(--color-light)); }
.vz-nav-link[aria-current='page'] {
  background-color: var(--nav-paper); color: var(--nav-ink);
  box-shadow: 0 6px 14px -8px color-mix(in srgb, var(--color-shadow) 60%, transparent), inset 0 -2px 0 color-mix(in srgb, var(--color-shadow) 6%, transparent);
}
.vz-nav-link[aria-current='page'] .vz-nav-icon { color: var(--nav-ink); animation: vz-nav-hop 480ms cubic-bezier(0.34, 1.56, 0.64, 1) 80ms 1 both; }
.vz-nav-link .vz-nav-icon { transition: transform 160ms ease; }
@media (hover: hover) and (pointer: fine) { .vz-nav-link:hover .vz-nav-icon { transform: translateY(-1px) rotate(-5deg) scale(1.06); } }
@media (prefers-reduced-motion: reduce) {
  .vz-leather, .vz-nav-link, .vz-nav-link .vz-nav-icon { transition: none; animation: none; }
}
`;
