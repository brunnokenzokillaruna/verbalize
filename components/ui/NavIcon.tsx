import type { NavItem } from '@/components/ui/navConfig';
import { Tuca } from '@/components/mascot/Tuca';

/** A menu entry's painted icon. The profile is the learner's travel mate, Tuca. */
export function NavIcon({ item, size }: { item: NavItem; size: number }) {
  if (item.paint === 'tuca') {
    return (
      <span className="vz-nav-icon grid shrink-0 place-items-center" style={{ width: size, height: size }}>
        <Tuca variant="cabeca" size={size * 1.08} motion="nenhum" accessory={null} />
      </span>
    );
  }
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
