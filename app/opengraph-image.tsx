import { ImageResponse } from 'next/og';
import { BRAND_PALETTE as P, paletteAlpha } from '@/lib/brandPalette';
import { LOGO_PATHS, LOGO_VIEWBOX } from '@/components/ui/logoMark';

export const alt = 'Verbalize — Aprenda francês e inglês com micro-histórias';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '80px',
          background: `linear-gradient(135deg, ${P.verde700} 0%, ${P.verde900} 55%, ${P.azul950} 100%)`,
          color: P.branco,
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '24px',
            marginBottom: '32px',
          }}
        >
          <div
            style={{
              width: '88px',
              height: '88px',
              borderRadius: '20px',
              background: P.papel50,
              border: `2px solid ${paletteAlpha(P.amarelo400, 0.6)}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg viewBox={LOGO_VIEWBOX} width="64" height="64">
              <path fill={P.amarelo500} d={LOGO_PATHS.amarelo} />
              <path fill={P.verde500} d={LOGO_PATHS.verde} />
              <path fill={P.azul500} d={LOGO_PATHS.azul} />
            </svg>
          </div>
          <span style={{ fontSize: '72px', fontWeight: 800, letterSpacing: '-0.03em' }}>
            Verbalize
          </span>
        </div>
        <p
          style={{
            fontSize: '40px',
            fontWeight: 600,
            lineHeight: 1.3,
            maxWidth: '900px',
            color: paletteAlpha(P.branco, 0.95),
          }}
        >
          Aprenda francês e inglês com micro-histórias e revisão espaçada
        </p>
        <p
          style={{
            marginTop: '24px',
            fontSize: '28px',
            color: paletteAlpha(P.branco, 0.7),
          }}
        >
          Método Ponte Português · Feito para brasileiros
        </p>
      </div>
    ),
    { ...size },
  );
}
