/**
 * Regression tests from the B1 lesson review (fr "Os três tempos do passado"):
 * empty practice on object options, register/aspect/minimal-pair checks,
 * visual grammar steps and formula colours. No Gemini call.
 * Run: npx tsx test-lesson-teaching-quality.ts
 */
import type { Exercise, GrammarBridgeResult } from './types';
import { normalizeExerciseArray } from './lib/practiceExercises/normalizeExerciseArray';
import { isMcqAnswerConsistent } from './lib/practiceExercises/validateChoiceConsistency';
import {
  collectLocalBridgeIssues,
  collectTeachingQualityIssues,
  frenchNegationMissingNe,
  aGentePluralAgreement,
  imparfaitTranslatedAsPerfective,
  stripSecondaryIssues,
} from './lib/grammarBridge/verifyGrammarBridge';
import { normalizeGrammarBridgeResult } from './lib/schemas/grammarBridge';
import { buildGrammarSteps } from './lib/grammarBridge/buildGrammarSteps';
import { slotRole } from './lib/grammarBridge/formulaSlots';
import {
  buildFormColorMap,
  buildTopicTrapPromptBlock,
  buildVisualAidsPromptBlock,
  focusNeedsDecisionGuide,
  focusNeedsTimeline,
  sanitizeTimeline,
} from './lib/grammarBridge/visualPedagogy';
import { buildTenseChoiceExerciseGuidance } from './lib/practiceExercises/grammarFocusExerciseGuidance';
import type { ExerciseTypeId } from './lib/practiceExercises/constants';
import { dropVariantsWithPortugueseWords, isListeningComprehensionPtBrPure } from './lib/practiceExercises/validatePtBrText';

let failed = 0;
function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`FAIL: ${message}`);
    failed++;
  } else {
    console.log(`ok - ${message}`);
  }
}

const FOCUS = 'Passé composé, imparfait e plus-que-parfait na mesma narrativa';

async function main() {
  // ── 1. Options sent as objects must not empty the practice ────────────────
  const raw = [
    {
      type: 'listening-comprehension',
      data: {
        dialogueAudio: "Camille: Tu étais pressé ?\nThomas: Le taxi a eu une panne sur l'autoroute.",
        questionPt: 'O que aconteceu com Thomas?',
        options: [{ text: 'O táxi dele quebrou na rodovia.' }, { text: 'Ele perdeu o passaporte.' }, { text: 'O trem atrasou.' }],
        correctIndex: 0,
        explanationPt: "Thomas disse que o táxi teve uma pane ('une panne') na rodovia.",
      },
    },
    {
      type: 'grammar-trap',
      data: {
        scenario: 's',
        question: 'q',
        options: [
          { sentence: "J'avais tout préparé.", translation: 'Eu tinha preparado tudo.', isCorrect: true },
          { sentence: "J'ai tout préparé.", translation: 'Eu preparei tudo.', isCorrect: false },
          { sentence: "Je préparais tout.", translation: 'Eu preparava tudo.', isCorrect: false },
          { sentence: "Je prépare tout.", translation: 'Eu preparo tudo.', isCorrect: false },
        ],
        explanation: 'e',
        trapRule: 't',
      },
    },
  ];
  const normalized = normalizeExerciseArray(raw)!;
  const lc = normalized[0].data as { options: unknown[] };
  assert(lc.options.every((o) => typeof o === 'string'), 'object options {text} are flattened to strings');
  const trap = normalized[1].data as { options: Array<{ sentence: string }> };
  assert(typeof trap.options[0] === 'object' && !!trap.options[0].sentence, 'grammar-trap object options are kept');

  assert(
    isMcqAnswerConsistent({ correctOption: { text: 'x' } as unknown as string, explanation: 'y' }) === false,
    'isMcqAnswerConsistent returns false (no throw) for a non-string option',
  );

  const broken: Exercise[] = [
    {
      type: 'listening-comprehension',
      data: {
        dialogueAudio: 'A: Bonjour.',
        questionPt: 'O que A disse?',
        options: [{ deep: { text: 'x' } }, 'Tchau', 'Nada'],
        correctIndex: 0,
        explanationPt: 'Ele disse bom dia.',
      },
    } as unknown as Exercise,
    normalized[1],
  ];
  const allowed = new Set<ExerciseTypeId>(['listening-comprehension', 'grammar-trap']);
  let threw = false;
  let kept: Exercise[] = [];
  // The validator module pulls in the Gemini client, which needs a key to load (never called here).
  process.env.GEMINI_API_KEY ??= 'test-key-not-used';
  const { validateAndSanitizeExercises } = await import('./lib/practiceExercises/validateGeneratedExercises');
  try {
    kept = await validateAndSanitizeExercises(broken, allowed, 'fr');
  } catch {
    threw = true;
  }
  assert(!threw, 'one malformed exercise does not throw away the whole set');
  assert(kept.some((e) => e.type === 'grammar-trap'), 'the valid exercise survives next to the malformed one');

  // ── 2. Register, aspect and minimal-pair checks ───────────────────────────
  assert(frenchNegationMissingNe("J'avais tout préparé, mais mon dossier s'ouvrait pas."), '"s\'ouvrait pas" without ne is flagged');
  assert(!frenchNegationMissingNe("Mon dossier ne s'ouvrait pas."), 'ne … pas passes');
  assert(!frenchNegationMissingNe('Pas de souci.'), '"Pas de souci" is not flagged');
  assert(imparfaitTranslatedAsPerfective("J'étais tellement gêné.", 'Eu fiquei com muita vergonha.'), 'imparfait → "fiquei" is flagged');
  assert(!imparfaitTranslatedAsPerfective("J'étais tellement gêné.", 'Eu estava morrendo de vergonha.'), 'imparfait → "estava" passes');
  assert(!imparfaitTranslatedAsPerfective("Il était parti.", 'Ele tinha ido embora.'), 'plus-que-parfait with être is not mistaken for imparfait');

  const reviewedBridge: GrammarBridgeResult = {
    insight: 'Pra contar um causo no passado, você junta três tempos: o mais antigo, o cenário e a ação.',
    explanation: ['Plus-que-parfait = avoir/être no imparfait + particípio.'],
    bridge: {
      portuguese: 'Eu ^^tinha preparado^^ tudo, mas o arquivo ^^não abria^^.',
      target: "J'^^avais tout préparé^^, mais mon dossier ^^s'ouvrait pas^^.",
      difference: 'O francês separa o que veio antes do cenário.',
    },
    brazilianTrap: {
      wrong: "J'ai tout préparé, mais mon dossier s'ouvrait.",
      right: "J'avais tout préparé, mais mon dossier s'ouvrait pas.",
      wrongPortuguese: 'Eu preparei tudo, mas meu arquivo abria.',
      rightPortuguese: 'Eu já tinha preparado tudo, mas meu arquivo não abria.',
      explanation: 'O fato anterior pede plus-que-parfait.',
    },
    dialogueExample: { target: 'Tout le monde attendait, j\'étais tellement gêné.', portuguese: 'Todo mundo estava esperando, eu fiquei com muita vergonha.' },
  };
  const quality = collectTeachingQualityIssues(reviewedBridge, 'fr');
  const fields = quality.map((i) => `${i.field}:${i.severity}`);
  assert(quality.some((i) => i.field === 'brazilianTrap' && /polarity/.test(i.problem)), 'trap mixing negation with the tense is rejected');
  assert(fields.includes('bridge.target:core'), 'bridge.target without ne is a core issue');
  assert(fields.includes('dialogueExample.target:secondary'), 'dialogue translation "fiquei" for imparfait is flagged (secondary)');
  assert(!quality.some((i) => i.field === 'dialogueExample.target' && /ne/.test(i.problem) && /register/.test(i.problem)), 'dialogueExample may stay verbatim (no register check)');
  const all = collectLocalBridgeIssues(reviewedBridge, 'fr', FOCUS);
  assert(all.some((i) => i.severity === 'core'), 'the reviewed B1 bridge would be regenerated');

  const goodTrap = collectTeachingQualityIssues(
    {
      brazilianTrap: {
        wrong: "J'attendais deux heures dans le froid.",
        right: "J'ai attendu deux heures dans le froid.",
        wrongPortuguese: 'Eu esperei duas horas no frio.',
        rightPortuguese: 'Eu esperei duas horas no frio.',
        explanation: 'Duração com começo e fim pede passé composé.',
      },
    },
    'fr',
  );
  assert(goodTrap.length === 0, 'a real minimal pair passes');

  // ── 3. Visual aids ────────────────────────────────────────────────────────
  assert(focusNeedsTimeline(FOCUS), 'three past tenses → timeline');
  assert(focusNeedsDecisionGuide(FOCUS), 'three past tenses → decision guide');
  assert(focusNeedsDecisionGuide('Par de Confusão: Qui VS Que (Relativos)'), 'confusion pair → decision guide');
  assert(!focusNeedsTimeline('Pronomes Demonstrativos: Celui, Celle, Ceux, Celles'), 'demonstratives → no timeline');
  assert(buildVisualAidsPromptBlock('Adjetivos Indefinidos: Chaque, certain') === '', 'no visual block for unrelated topics');
  assert(buildTenseChoiceExerciseGuidance(FOCUS, 'fr').includes('fill-gap-production'), 'tense lessons ask for tense-choice practice');

  const timeline = sanitizeTimeline({
    caption: 'O que veio antes, o cenário e a ação',
    events: [
      { target: 'Il pleuvait depuis le matin.', portuguese: 'Chovia desde de manhã.', form: 'imparfait', kind: 'background', start: 0, end: 9 },
      { target: 'Mon train était déjà parti.', portuguese: 'Meu trem já tinha partido.', form: 'plus-que-parfait', kind: 'point', start: 3 },
      { target: 'Je suis arrivé à la gare.', portuguese: 'Cheguei à estação.', form: 'passé composé', kind: 'point', start: 4 },
      { target: "J'ai attendu une heure.", portuguese: 'Esperei uma hora.', form: 'passé composé', kind: 'span', start: 4, end: 7 },
      { target: 'bad', portuguese: '', form: 'x', kind: 'point', start: 1 },
      { target: 'Broken span', portuguese: 'x', form: 'imparfait', kind: 'span', start: 8, end: 2 },
      { target: 'Way out', portuguese: 'y', form: 'imparfait', kind: 'nope', start: 1 },
    ],
  });
  assert(timeline?.events.length === 5, 'sanitizeTimeline drops incomplete/unknown events');
  assert(timeline?.events[4].kind === 'point', 'a span whose end is before its start becomes a point');

  const bridgeWithVisuals = normalizeGrammarBridgeResult(
    {
      insight: 'Você junta três tempos: o mais antigo, o cenário e a ação que faz a história andar.',
      explanation: ['a', 'b', 'c', 'd', 'e'],
      bridge: {
        portuguese: 'Eu ^^tinha preparado^^ tudo.',
        target: "J'^^avais tout préparé^^.",
        difference: 'O que veio antes vai no plus-que-parfait.',
      },
      timeline: timeline as unknown as GrammarBridgeResult['timeline'],
      decisionGuide: {
        title: 'Qual tempo do passado eu uso?',
        questions: [
          { question: 'Aconteceu ANTES de outro fato passado?', yesForm: 'plus-que-parfait' },
          { question: 'Faz a história andar?', yesForm: 'passé composé' },
        ],
        otherwise: { form: 'imparfait', when: 'cenário, hábito, em andamento' },
      },
    } as GrammarBridgeResult,
    'fr',
    FOCUS,
  )!;
  assert(Array.isArray(bridgeWithVisuals.explanation) && bridgeWithVisuals.explanation.length === 4, 'explanation keeps up to 4 items');
  const steps = buildGrammarSteps(bridgeWithVisuals, 'fr', 'GRAM', FOCUS);
  const order = steps.map((s) => s.type);
  assert(order.includes('timeline') && order.includes('decision'), 'timeline and decision steps are built');
  assert(order.indexOf('regra') < order.indexOf('timeline'), 'timeline comes after the rule');
  assert(order.indexOf('timeline') < order.indexOf('decision'), 'decision guide comes after the timeline');
  const colors = buildFormColorMap(bridgeWithVisuals);
  assert(new Set(colors.values()).size === 3, 'three forms get three different colours');

  const stripped = stripSecondaryIssues(bridgeWithVisuals, [
    { field: 'timeline.events[1]', severity: 'secondary', problem: 'x' },
  ]);
  assert(!stripped.timeline, 'a wrong timeline event drops the whole drawing');

  // ── 4. Formula colours follow the chip's job, not its position ────────────
  assert(slotRole(0, 2, '[avoir/être imparfait]') === 'verb', 'auxiliary chip in first position is a verb piece');
  assert(slotRole(1, 2, '[participe passé]') === 'verb', 'participle chip is a verb piece');
  assert(slotRole(0, 3, '[Sujeito]') === 'subject', 'subject chip stays subject');
  assert(slotRole(2, 3, '[lieu]') === 'complement', 'unknown chip falls back to its position');

  // ── 5. B2 review (fr-b2-337, condicionais mistas) ─────────────────────────
  assert(focusNeedsTimeline('Frases Condicionais Mistas (Condition Mixte)'), 'mixed conditionals get a timeline');
  assert(focusNeedsDecisionGuide('Frases Condicionais Mistas (Condition Mixte)'), 'mixed conditionals get a decision guide');
  assert(!focusNeedsTimeline('Conditionnel Présent: Conjugação e Uso'), 'politeness conditional gets no timeline');
  assert(!focusNeedsDecisionGuide('Plus-que-parfait'), 'one named form is not a contrast');
  assert(buildTopicTrapPromptBlock('Frases Condicionais Mistas', 'fr').includes("Si j'aurais su"), 'conditional topics ask for the si + conditionnel trap');
  assert(buildTopicTrapPromptBlock('Respondendo com Si a Perguntas Negativas', 'fr') === '', 'answering with si is not a hypothesis');
  assert(aGentePluralAgreement('Se a gente tivesse assinado, a gente estaria tranquilos.'), 'a gente + plural adjective is flagged');
  assert(aGentePluralAgreement('a gente não estaria presos'), 'a gente não + plural participle is flagged');
  assert(!aGentePluralAgreement('Se a gente tivesse assinado, a gente estaria tranquilo.'), 'a gente + singular passes');
  assert(!aGentePluralAgreement('a gente era pelas ruas'), 'preposition after a gente is not an adjective');
  assert(
    dropVariantsWithPortugueseWords(
      ['Si on avait plus de crédibilité, ils accepteraient.', 'Si nous avions plus de crédibilidade, ils accepteraient.'],
      'Se nós tivéssemos mais credibilidade, eles aceitariam.',
      'Si nous avions plus de crédibilité, ils accepteraient.',
    ).length === 1,
    'variant with a Portuguese word is dropped, the clean one stays',
  );
  assert(
    isListeningComprehensionPtBrPure({
      questionPt: 'O que eles concluem sobre a crise?',
      options: ['Eles estão num impasse.', 'Eles venderam a empresa.'],
      explanationPt: 'A crise não teria explodido.',
      lessonVocabulary: ['impasse', 'transparence'],
      dialogueAudio: "Camille: Si nous étions plus attentifs, cette crise n'aurait pas éclaté.",
    }),
    'crise / impasse are Portuguese too, not a leak',
  );

  if (failed > 0) {
    console.error(`\n${failed} check(s) failed`);
    process.exit(1);
  }
  console.log('\nAll teaching-quality checks passed');
}

void main();
