/* eslint-disable @next/next/no-img-element */
type LogoProps = {
  /** Pixels, or any CSS width for `mono`. */
  size?: number | string;
  className?: string;
  /**
   * `color` (default): the painted toucan; its body turns denim blue in dark mode.
   * `paper`: always the navy body, for light surfaces that stay light in dark mode.
   * `mono`: one colour, `currentColor`, for stamps, watermarks and single-ink use.
   */
  variant?: 'color' | 'paper' | 'mono';
  /** Accessible name. Pass an empty string when the logo sits next to the word "Verbalize". */
  alt?: string;
};

const MONO_MASK = 'url(/brand/logo-uma-cor.webp) center / contain no-repeat';

/** The Verbalize mark: Tuca in flight, the raised wings drawing the V. Files in public/brand/. */
export function Logo({ size = 32, className = '', variant = 'color', alt = 'Verbalize' }: LogoProps) {
  if (variant === 'mono') {
    return (
      <span
        className={className}
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        style={{
          display: 'block',
          width: size,
          aspectRatio: '1',
          background: 'currentColor',
          mask: MONO_MASK,
          WebkitMask: MONO_MASK,
        }}
      />
    );
  }

  const image = (file: string, theme: string) => (
    <img
      src={`/brand/${file}.webp`}
      alt={alt}
      width={size}
      height={size}
      draggable={false}
      className={`${className} ${theme}`.trim()}
    />
  );

  if (variant === 'paper') return image('logo-claro', '');
  return (
    <>
      {image('logo-claro', 'logo-claro')}
      {image('logo-escuro', 'logo-escuro')}
    </>
  );
}
