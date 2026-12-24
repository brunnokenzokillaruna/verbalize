import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { BRAND_PALETTE as P, paletteAlpha } from '@/lib/brandPalette';

export const alt = 'Verbalize — Aprenda francês e inglês com micro-histórias';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OpenGraphImage() {
  // PNG, because Satori does not read WebP
  const logo = await readFile(join(process.cwd(), 'public/brand/logo-claro-256.png'), 'base64');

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
              width: '128px',
              height: '128px',
              borderRadius: '30px',
              background: P.papel50,
              border: `2px solid ${paletteAlpha(P.amarelo400, 0.6)}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <img src={`data:image/png;base64,${logo}`} alt="" width={104} height={104} />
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
