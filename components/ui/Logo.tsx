import { LOGO_PATHS, LOGO_VIEWBOX } from '@/components/ui/logoMark';

type LogoProps = {
  size?: number;
  className?: string;
  /**
   * `color` (default): flag colours from the logo tokens, brighter in dark mode.
   * `mono`: one colour, `currentColor`, for stamps, watermarks and single-ink use.
   */
  variant?: 'color' | 'mono';
  /** Accessible name. Pass an empty string when the logo sits next to the word "Verbalize". */
  alt?: string;
};

export function Logo({ size = 32, className, variant = 'color', alt = 'Verbalize' }: LogoProps) {
  const mono = variant === 'mono';
  const fill = (token: keyof typeof LOGO_PATHS) =>
    mono ? 'currentColor' : `var(--color-logo-${token})`;

  return (
    <svg
      viewBox={LOGO_VIEWBOX}
      width={size}
      height={size}
      className={className}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      focusable="false"
    >
      <path fill={fill('amarelo')} d={LOGO_PATHS.amarelo} />
      <path fill={fill('verde')} d={LOGO_PATHS.verde} />
      <path fill={fill('azul')} d={LOGO_PATHS.azul} />
    </svg>
  );
}
