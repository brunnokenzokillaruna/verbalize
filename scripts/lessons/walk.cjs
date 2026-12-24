/**
 * Plays a whole prepared lesson in a browser, like a learner, and reports what does not fit.
 * Needs Playwright (not a dependency of the app) and the test page:
 *
 *   mkdir -p app/zz-harness && cp scripts/lessons/harness-page.tsx app/zz-harness/page.tsx
 *   npx next dev -p 3112
 *   node scripts/lessons/walk.cjs fr-a1-v5-007 390x844 light
 *
 * Expected: no OVER line (nothing scrolls), every recording with status 200, 0 server calls.
 * Pictures of every screen go to tmp-eval/screens. Delete app/zz-harness when done.
 */
/* eslint-disable @typescript-eslint/no-require-imports -- Playwright is installed globally, where only require finds it */
const { mkdirSync } = require('node:fs');
const { join } = require('node:path');
const { chromium } = require('playwright');

const [id, size = '390x844', theme = 'light'] = process.argv.slice(2);
const [width, height] = size.split('x').map(Number);
const FOLDER = join(__dirname, '..', '..', 'tmp-eval', 'screens');
const NOTHING = '–';

const exactly = (text) => new RegExp(`^\\s*${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`);

async function main() {
  mkdirSync(FOLDER, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width, height },
    colorScheme: theme === 'dark' ? 'dark' : 'light',
  });
  page.setDefaultTimeout(6000);

  const errors = new Set();
  const recordings = {};
  let serverCalls = 0;
  page.on('pageerror', (e) => errors.add(e.message.slice(0, 200)));
  page.on('response', (r) => {
    if (new URL(r.url()).pathname.startsWith('/audio/'))
      recordings[r.status()] = (recordings[r.status()] ?? 0) + 1;
    if (r.request().method() === 'POST') serverCalls++;
  });

  const query = `id=${id}${theme === 'dark' ? '&dark=1' : ''}`;
  await page.goto(`http://localhost:3112/zz-harness?${query}`, { timeout: 120000 });
  await page.waitForFunction(() => window.__script);
  await page.addStyleTag({ content: 'nextjs-portal{display:none}' });
  const script = await page.evaluate(() => window.__script);
  const main = page.locator('main');
  const objects = script.scene?.objects ?? [];

  let shots = 0;
  async function shot(name) {
    await page.waitForTimeout(550);
    const over = await page.evaluate(() => {
      const box = document.querySelector('main');
      const root = document.documentElement;
      return {
        stage: box.scrollHeight - box.clientHeight,
        width: root.scrollWidth - innerWidth,
        page: root.scrollHeight - innerHeight,
      };
    });
    const file = `${id}-${width}-${theme}-${String(shots++).padStart(2, '0')}-${name}`;
    if (Object.values(over).some((v) => v > 0)) console.log('OVER', file, JSON.stringify(over));
    await page.screenshot({ path: join(FOLDER, `${file}.png`) });
  }

  const button = (text) => main.locator('button', { hasText: exactly(text) }).first();
  const press = (text) => button(text).click();
  async function next() {
    await page.locator('div.border-t button').last().click();
    await page.waitForTimeout(80);
  }
  async function say(text) {
    const field = page.getByLabel('Sua resposta em francês');
    if (!(await field.count())) await press('Digitar');
    await field.fill(text);
    await page.getByRole('button', { name: 'Responder' }).click();
    await page.waitForTimeout(150);
  }
  /** Shows the "wrong" screen once per stage, then answers right. */
  async function choose(options, answer, first) {
    if (first) {
      await press(options.find((o) => o !== answer));
      await shot('errou');
    }
    await press(answer);
  }
  async function skipMicrophone() {
    const skip = main.locator('button', { hasText: 'Agora não posso' });
    if (await skip.count()) await skip.click();
  }
  const tapObject = (word) =>
    page
      .getByRole('button', { name: objects.find((o) => o.word === word).pt, exact: true })
      .click();
  async function tapAll(count) {
    for (let i = 0; i < count; i++) await main.locator('li button').nth(i).click();
  }

  async function choices(stage) {
    for (const [i, item] of stage.items.entries()) {
      await shot(stage.type);
      await choose(item.options, item.options[item.answer], i === 0);
      await shot('certo');
      await next();
    }
  }
  async function record(stage) {
    for (let i = 0; i < (stage.items?.length ?? 1); i++) {
      await shot(stage.type);
      await skipMicrophone();
      await next();
    }
  }

  const PLAY = {
    async listen(stage) {
      await shot('listen');
      await next();
      await shot('marcar');
      for (const answer of stage.answers) await press(answer);
      await next();
      await shot('certo');
      await next();
    },
    guess: choices,
    trap: choices,
    async read() {
      const before = await page.evaluate(() => window.__stage());
      while ((await page.evaluate(() => window.__stage())) === before) {
        const note = main.locator('ol button').first();
        if (await note.count()) await note.click();
        await shot('ler');
        await next();
      }
    },
    async act(stage) {
      for (const [i, turn] of stage.turns.entries()) {
        await shot('act');
        if (i === 0) {
          await press('Uma ajuda');
          await shot('ajuda');
          await press('Ver a resposta');
          await shot('modelo');
        }
        await say(turn.model);
      }
      await shot('fim');
      await next();
    },
    async explore() {
      await shot('explore');
      for (const object of objects) {
        await tapObject(object.word);
        await shot('objeto');
      }
      await next();
    },
    async memory(stage) {
      const cards = main.locator('.flex-wrap button');
      const wordOf = [];
      await shot('memory');
      const played = objects.filter((o) => !stage.words || stage.words.includes(o.word));
      for (let i = 0; i < played.length * 2; i++) {
        await cards.nth(i).click();
        const label = (await cards.nth(i).getAttribute('aria-label')).replace('Imagem: ', '');
        wordOf.push(objects.find((o) => o.pt === label || o.word === label).word);
        await page.waitForTimeout(40);
      }
      await page.waitForTimeout(1300);
      for (const { word } of played)
        for (const [i, found] of wordOf.entries()) if (found === word) await cards.nth(i).click();
      await shot('pares');
      await next();
      for (const item of stage.articles?.items ?? []) {
        await press(item.answer);
        await shot('artigo');
        await next();
      }
    },
    async 'listen-tap'(stage) {
      for (const item of stage.items) {
        await shot('listen-tap');
        await tapObject(item.answer);
        await shot('certo');
        await next();
      }
    },
    async describe(stage) {
      for (const step of stage.steps) {
        await shot('describe');
        if (step.kind === 'complete') await choose(step.options, step.answer, true);
        if (step.kind === 'order')
          for (const word of step.words)
            await main
              .locator('.flex-wrap')
              .last()
              .locator('button', { hasText: exactly(word) })
              .first()
              .click();
        if (step.kind === 'speak') await say(step.model.join(' '));
        await shot('certo');
        await next();
      }
    },
    async observe(stage) {
      await shot('observe');
      await tapAll(stage.sentences.length);
      await shot('pista');
      await next();
    },
    async discover(stage) {
      for (const [i, item] of stage.items.entries()) {
        await shot('discover');
        await choose(item.options, item.answer, i === 0);
        await shot('certo');
        await next();
      }
    },
    async rule() {
      for (const line of ['regra', 'nota', 'dica']) {
        await shot(line);
        await next();
      }
    },
    async create(stage) {
      for (const prompt of stage.prompts) {
        await shot('create');
        await say(prompt.models[0]);
        await shot('certo');
        await next();
      }
    },
    async action(stage) {
      await shot('action');
      await tapAll(stage.scenes.length);
      await shot('ouvidas');
      await next();
      await shot('dica');
      await next();
    },
    async build(stage) {
      const label = (ending) => (ending === NOTHING ? 'nada' : ending);
      await shot('build');
      for (const [i, row] of stage.rows.entries())
        await choose(row.options.map(label), label(row.ending), i === 0);
      await shot('pronto');
      await next();
    },
    async sprint(stage) {
      await shot('sprint');
      await press('Treinar sem relógio');
      await shot('correndo');
      for (const item of stage.items) await press(item.answer);
      await shot('fim');
      await next();
    },
    async use(stage) {
      for (const [i, step] of stage.steps.entries()) {
        await shot('use');
        await choose(step.options, step.answer, i === 0);
      }
      await shot('resumo');
      await next();
      await shot('vez');
      await say(stage.prompt.models[0]);
      await shot('fim');
      await next();
    },
    async hunch(stage) {
      await shot('hunch');
      await choose(stage.item.options, stage.item.options[stage.item.answer], true);
      await shot('certo');
      await next();
    },
    async origin(stage) {
      await shot('origin');
      for (let i = 0; i < stage.cards.length; i++) {
        await main.locator('li button').nth(i).click();
        await shot('carta');
      }
      await next();
    },
    async register(stage) {
      for (const item of stage.items) {
        await shot('register');
        await press(item.fits ? 'Pode usar' : 'Melhor não');
        await shot('certo');
        await next();
      }
      await shot('escala');
      await next();
    },
    async chat(stage) {
      for (const [i, turn] of stage.turns.entries()) {
        await shot('chat');
        await choose(turn.options, turn.options[turn.answer], i === 0);
      }
      await shot('ultima');
      await say(stage.last.prompt.models[0]);
      await shot('fim');
      await next();
    },
    async contrast(stage) {
      for (const item of stage.items) {
        await shot('contrast');
        await page.getByRole('button', { name: 'Ouvir a palavra' }).click();
        await page.waitForTimeout(900);
        await main.locator('button', { hasText: item.options[item.answer].word }).first().click();
        await shot('certo');
        await next();
      }
    },
    async mouth() {
      for (const part of ['mouth', 'truque', 'ler']) {
        await shot(part);
        await next();
      }
    },
    record,
    twister: record,
    async briefing() {
      await shot('briefing');
      await next();
      await shot('mochila');
      await next();
    },
    async mission(stage) {
      for (const [i, turn] of stage.turns.entries()) {
        await shot('mission');
        if (i === 0) {
          await press('Ver o texto');
          await shot('texto');
          await press('Uma ajuda');
          await shot('ajuda');
        }
        await say(turn.prompt.models[0]);
      }
      await shot('fim');
      await next();
    },
    async outcome() {
      await shot('outcome');
      await next();
    },
    async story(stage) {
      for (let i = 0; i < stage.pages.length; i++) {
        await shot('story');
        await main.locator('p button').first().click();
        await shot('nota');
        await press('Ver em português');
        await shot('pt');
        await next();
      }
    },
    async truefalse(stage) {
      for (const item of stage.items) {
        await shot('truefalse');
        await press(item.isTrue ? 'Verdadeiro' : 'Falso');
        await shot('certo');
        await next();
      }
    },
    async compare(stage) {
      for (let i = 0; i < stage.rows.length; i++) {
        await shot('compare');
        await next();
      }
    },
    async opinion(stage) {
      await shot('opinion');
      await main.locator('button', { hasText: stage.choices[0].label }).first().click();
      await shot('porque');
      await say(stage.choices[0].model);
      await shot('fim');
      await next();
    },
  };

  await shot('abertura');
  await next();
  for (const stage of script.stages) await PLAY[stage.type](stage);

  const finished = (await page.locator('#signals').textContent()).length > 0;
  console.log(id, size, theme, finished ? 'FINISHED' : 'DID NOT FINISH');
  console.log('recordings', JSON.stringify(recordings), 'server calls', serverCalls);
  if (errors.size > 0) console.log('ERRORS', [...errors]);
  await browser.close();
}

main().catch((error) => {
  console.error(id, size, String(error).slice(0, 700));
  process.exit(1);
});
