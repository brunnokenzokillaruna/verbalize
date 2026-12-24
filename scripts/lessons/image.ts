/**
 * Paints one illustration for a lesson (PAID, needs GEMINI_API_KEY) and saves it in
 * public/images/lessons. Refuses to paint over a picture that already exists.
 *
 *   npx tsx scripts/lessons/image.ts hotel-recepcao 4:3 "Lucas at a small hotel reception…" --with lucas,agente
 *   npx tsx scripts/lessons/image.ts obj-cle,obj-lit,obj-porte 1:1 "a room key; a bed; a door" --objects
 *
 * --with      characters in the scene (docs/licoes/personagens), so they always look the same
 * --objects   single objects on a transparent background, painted together in one picture
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const MODEL = 'gemini-nano-banana-2.1';
const ROOT = join(__dirname, '..', '..');
const OUT = join(ROOT, 'public', 'images', 'lessons');
const ORIGINALS = join(ROOT, 'tmp-eval', 'images');

const STYLE =
  'Modern storybook digital painting: soft visible brush strokes, clean dark outlines, warm muted palette ' +
  '(cream, ochre, navy, olive), natural adult proportions, calm light. No text, letters or logos unless asked for.';

const flag = (name: string) => process.argv.indexOf(`--${name}`);
const [names, ratio, prompt] = process.argv.slice(2);

/** Finds the picture in the answer: the only very long text called "data". */
function findImage(value: unknown): string | null {
  if (!value || typeof value !== 'object') return null;
  for (const [key, inner] of Object.entries(value)) {
    if (key === 'data' && typeof inner === 'string' && inner.length > 5000) return inner;
    const found = findImage(inner);
    if (found) return found;
  }
  return null;
}

async function paint(text: string, references: string[]): Promise<Buffer> {
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST',
    headers: {
      'x-goog-api-key': process.env.GEMINI_API_KEY ?? '',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      input: [
        { type: 'text', text },
        ...references.map((file) => ({
          type: 'image',
          mime_type: 'image/jpeg',
          data: readFileSync(file).toString('base64'),
        })),
      ],
      response_format: {
        type: 'image',
        mime_type: 'image/jpeg',
        aspect_ratio: ratio,
        image_size: '1K',
      },
    }),
  });
  if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 400)}`);
  const image = findImage(await res.json());
  if (!image) throw new Error('The answer has no picture');
  return Buffer.from(image, 'base64');
}

/** Turns the green background transparent and removes the green glow on the edges. */
async function cutOut(image: Buffer): Promise<Buffer> {
  const { data, info } = await sharp(image)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const strongest = Math.max(data[i], data[i + 2]);
    const excess = data[i + 1] - strongest;
    data[i + 3] = Math.round(255 * Math.min(1, Math.max(0, 1 - (excess - 25) / 90)));
    data[i + 1] = Math.min(data[i + 1], strongest + 8);
  }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .png()
    .toBuffer();
}

/** Runs of `true` in a row, joined when the gap between them is smaller than `gap`. */
function runs(filled: boolean[], gap: number): Array<[number, number]> {
  const found: Array<[number, number]> = [];
  filled.forEach((isFilled, i) => {
    if (!isFilled) return;
    const last = found.at(-1);
    if (last && i - last[1] <= gap) last[1] = i;
    else found.push([i, i]);
  });
  // Specks of paint are not objects.
  return found.filter(([start, end]) => end - start >= gap);
}

/** Where each object is, in reading order. The model never keeps to an exact grid. */
async function findObjects(cut: Buffer) {
  const { data, info } = await sharp(cut)
    .extractChannel('alpha')
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const isPainted = (x: number, y: number) => data[y * width + x] > 30;
  const gap = Math.round(width * 0.03);
  const range = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const columns = range(0, width - 1);
  const rows = runs(
    range(0, height - 1).map((y) => columns.some((x) => isPainted(x, y))),
    gap,
  );
  return rows.flatMap(([top, bottom]) =>
    runs(
      columns.map((x) => range(top, bottom).some((y) => isPainted(x, y))),
      gap,
    ).map(([left, right]) => ({
      left,
      top,
      width: right - left + 1,
      height: bottom - top + 1,
    })),
  );
}

async function main() {
  if (!names || !ratio || !prompt) throw new Error('Usage: image.ts <name> <ratio> "<prompt>"');
  const files = names.split(',').map((name) => ({ name, file: join(OUT, `${name}.webp`) }));
  for (const { name, file } of files)
    if (existsSync(file))
      throw new Error(`${name} already exists: delete it first to paint it again`);
  mkdirSync(ORIGINALS, { recursive: true });

  if (flag('objects') < 0) {
    const people = flag('with') < 0 ? [] : process.argv[flag('with') + 1].split(',');
    const references = people.map((p) => join(ROOT, 'docs', 'licoes', 'personagens', `${p}.jpg`));
    const cast = people.length
      ? ` The reference pictures show, in order: ${people.join(', ')}. Keep their faces, hair and clothes identical.`
      : '';
    const image = await paint(`${STYLE}${cast}\nScene: ${prompt}`, references);
    writeFileSync(join(ORIGINALS, `${files[0].name}.jpg`), image);
    await sharp(image)
      .resize({ width: 1200, height: 1200, fit: 'inside' })
      .webp({ quality: 82 })
      .toFile(files[0].file);
    console.log(files[0].file);
    return;
  }

  const columns = Math.ceil(Math.sqrt(files.length));
  const rows = Math.ceil(files.length / columns);
  const sheet = await paint(
    `${STYLE}\nA sheet of ${files.length} separate objects on a flat pure green (#00FF00) background, in a regular grid of ` +
      `${columns} columns and ${rows} rows, one object centred in each cell with wide green margins, no shadows, nothing green in the objects. ` +
      `In reading order: ${prompt}`,
    [],
  );
  writeFileSync(join(ORIGINALS, `${files[0].name}-sheet.jpg`), sheet);
  const cut = await cutOut(sheet);
  const objects = await findObjects(cut);
  if (objects.length !== files.length)
    throw new Error(
      `Found ${objects.length} objects instead of ${files.length}. The painting is saved in ${ORIGINALS}: cut it by hand instead of paying again.`,
    );
  for (const [i, { file }] of files.entries()) {
    const single = await sharp(cut).extract(objects[i]).toBuffer();
    await sharp(single)
      .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 30 })
      .resize({ width: 520, height: 520, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 86 })
      .toFile(file);
    console.log(file);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
