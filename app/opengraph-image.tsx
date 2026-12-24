import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { BRAND_PALETTE as P } from '@/lib/brandPalette';
import { OPEN_COURSES_TITLE } from '@/lib/pausedCourses';
import { ogImage } from '@/lib/siteMetadata';

export const alt = ogImage.alt;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OpenGraphImage() {
  // PNG and JPEG, because Satori does not read WebP
  const [logo, scene] = await Promise.all([
    readFile(join(process.cwd(), 'public/brand/logo-claro-256.png'), 'base64'),
    readFile(join(process.cwd(), 'public/landing/ponte-og.jpg'), 'base64'),
  ]);

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', color: P.tinta900 }}>
        <img
          src={`data:image/jpeg;base64,${scene}`}
          alt=""
          width={1200}
          height={630}
          style={{ position: 'absolute', top: 0, left: 0 }}
        />
        <div
          style={{
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            paddingTop: '34px',
            fontFamily: 'system-ui, sans-serif',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
            <img src={`data:image/png;base64,${logo}`} alt="" width={104} height={104} />
            <span style={{ fontSize: '80px', fontWeight: 800, letterSpacing: '-0.03em' }}>Verbalize</span>
          </div>
          <span style={{ marginTop: '6px', fontSize: '36px', fontWeight: 600 }}>
            {`${OPEN_COURSES_TITLE} a partir do seu português`}
          </span>
        </div>
      </div>
    ),
    { ...size },
  );
}
