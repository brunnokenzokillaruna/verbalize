import type { NavItem } from '@/components/ui/navConfig';

/** A menu entry's painted icon. */
export function NavIcon({ item, size }: { item: NavItem; size: number }) {
  if (item.paint) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={`/dashboard/selos/${item.paint}.webp`}
        alt=""
        style={{ width: size, height: size }}
        draggable={false}
        className="vz-nav-icon shrink-0 object-contain"
      />
    );
  }
  return <item.Icon size={size * 0.72} strokeWidth={2} aria-hidden="true" className="vz-nav-icon shrink-0" />;
}
