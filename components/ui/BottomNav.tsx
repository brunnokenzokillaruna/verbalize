'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { NAV_CSS, NAV_ITEMS, isNavItemActive, navCoverVars } from '@/components/ui/navConfig';

// Pages where the bottom nav should be hidden
const HIDDEN_ON = ['/lesson', '/review'];

/** Mobile navigation: a floating leather dock in the colour of the current passport. */
export function BottomNav() {
  const pathname = usePathname();
  const { profile } = useAuthStore();

  // Hide on lesson page (CheckButton occupies the bottom)
  if (HIDDEN_ON.some((p) => pathname.startsWith(p))) return null;

  const items = NAV_ITEMS.filter((item) => !item.adminOnly);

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
        {items.map(({ href, label, Icon }) => {
          const isActive = isNavItemActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? 'page' : undefined}
              className="vz-nav-link relative flex min-w-0 flex-1 flex-col items-center justify-center gap-[3px] rounded-[16px] py-2 min-h-[52px]"
            >
              <Icon size={21} strokeWidth={isActive ? 2.3 : 1.8} className="vz-nav-icon" />
              <span className={`max-w-full truncate text-[10.5px] leading-none ${isActive ? 'font-bold' : 'font-semibold'}`}>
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
`;
