/**
 * Writes docs/licoes/controle-*.md: which lessons already have a script.
 * Reads the curriculum and the prepared scripts, so nobody keeps the list by hand.
 *
 *   npx tsx scripts/lessons/status.ts
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderLessonStatus, STATUS_FILES } from './statusReport';

for (const { language, file } of STATUS_FILES) {
  const { markdown, summary } = renderLessonStatus(language);
  writeFileSync(join(__dirname, '..', '..', file), markdown);
  console.log(`${file}: ${summary}`);
}
