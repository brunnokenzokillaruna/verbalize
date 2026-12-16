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
import {
  buildConcessionBridgeGuidance,
  buildConcessionExerciseGuidance,
  buildConcessionHookHint,
  claimsConcessiveMoodMatchesPortuguese,
  concessiveExerciseProblem,
  frenchConcessiveMoodError,
  missingConcessiveEssentials,
  quandBienMemeTranslatedWithoutImperfectSubjunctive,
  repairFrenchConcessiveTerms,
} from './lib/pedagogy/concession';
import { dropVariantsWithPortugueseWords, isListeningComprehensionPtBrPure } from './lib/practiceExercises/validatePtBrText';
import { isValidErrorCorrectionExercise } from './utils/errorCorrection';
import { stripPromptEchoFromHint } from './lib/schemas/grammarBridge';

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

  // ── 6. C1 review (fr-c1-375, estruturas concessivas avançadas) ────────────
  // The broad focus names no form: the lesson taught only avoir beau + quitte à.
  const c1Bridge = buildConcessionBridgeGuidance('Estruturas Concessivas Avançadas', 'fr', 'C1');
  for (const tool of ['bien que', 'même si', 'quand bien même', 'avoir beau', 'quel que soit', 'malgré']) {
    assert(c1Bridge.includes(tool), `C1 concession guidance names "${tool}"`);
  }
  assert(c1Bridge.includes('"quitte à" NÃO é o foco'), 'quitte à is not taught as the concessive structure');
  assert(c1Bridge.includes('nunca diga "igual ao português"'), 'guidance forbids "same as Portuguese" for the moods');
  assert(buildConcessionBridgeGuidance("Subjonctif: Orações Concessivas", "fr", "B2").includes("contraste central"), "B2 concessive lesson gets the core contrast only");
  assert(buildConcessionBridgeGuidance('Imparfait', 'fr', 'C1') === '', 'non-concessive focus gets no concession block');
  assert(buildConcessionBridgeGuidance('Estruturas Concessivas Avançadas', 'en', 'C1') === '', 'English lessons are untouched');
  assert(buildConcessionHookHint('Estruturas Concessivas Avançadas', 'fr', 'C1').includes('2 or 3 DIFFERENT'), 'hook asks for 2-3 different concessive structures');
  assert(buildConcessionExerciseGuidance('Estruturas Concessivas Avançadas', 'fr', 'C1').includes("Quand bien même il serait d'accord, je refuse"), 'practice guidance keeps a present main clause valid');
  assert(focusNeedsDecisionGuide('Estruturas Concessivas Avançadas'), 'concessive lessons get a "qual eu uso?" guide');
  assert(!focusNeedsDecisionGuide('Produção: tese + concessão'), 'a writing mission about concession is not forced into a guide');

  assert(
    repairFrenchConcessiveTerms("Uso de 'avoir beau' e « quand bien mesmo + conditionnel ».") ===
      "Uso de 'avoir beau' e « quand bien même + conditionnel ».",
    '"quand bien mesmo" is repaired to "quand bien même"',
  );

  assert(frenchConcessiveMoodError("Même s'il viendrait, ça ne changerait rien.") !== null, 'même si + conditionnel is flagged');
  assert(frenchConcessiveMoodError('Même si les ministres signeraient, rien ne bougerait.') !== null, 'même si + plural conditional is flagged');
  assert(frenchConcessiveMoodError("Même s'il pleuvait, je sortirais.") === null, 'même si + imparfait, conditional in the main clause, passes');
  assert(frenchConcessiveMoodError('Même si elle préparait tout, il critiquait.') === null, 'imparfait of a -rer verb is not a conditional');
  assert(frenchConcessiveMoodError('Quand bien même il vienne, ça ne changera rien.') !== null, 'quand bien même + subjonctif is flagged');
  assert(frenchConcessiveMoodError("Quand bien même un compromis serait trouvé, les chefs d'État ne l'appliqueraient pas.") === null, 'quand bien même + serait passes');
  assert(frenchConcessiveMoodError('Quand bien même tu aurais raison, il ne faudrait pas crier.') === null, 'quand bien même + aurais passes');
  assert(frenchConcessiveMoodError("Quand bien même il pleuvrait, je sortirais.") === null, 'quand bien même + pleuvrait passes');
  assert(frenchConcessiveMoodError('Ils ont beau négocier, rien ne change.') === null, 'avoir beau sentence passes');

  assert(
    quandBienMemeTranslatedWithoutImperfectSubjunctive(
      "Quand bien même un accord crucial serait trouvé, les ministres ne l'appliqueraient pas.",
      'Ainda que um acordo crucial seja encontrado, os ministros não o aplicariam.',
    ),
    'quand bien même → "seja" is flagged (needs "fosse")',
  );
  assert(
    !quandBienMemeTranslatedWithoutImperfectSubjunctive(
      'Quand bien même il viendrait, je partirais.',
      'Ainda que ele viesse, eu iria embora.',
    ),
    'quand bien même → "viesse" passes',
  );
  assert(
    quandBienMemeTranslatedWithoutImperfectSubjunctive('Quand bien même ce serait vrai, je refuse.', 'Mesmo que esse seja o caso, eu recuso.'),
    '"esse" is not mistaken for an imperfect subjunctive',
  );

  const concessionBridge = {
    insight: "Pra admitir um fato sem mudar a conclusão.",
    explanation: ["même si + indicatif."],
    bridge: { portuguese: 'Mesmo que ele viesse, nada mudaria.', target: "Même s'il viendrait, rien ne changerait.", difference: 'x' },
    patterns: [
      {
        label: 'Quand bien même',
        target: 'Quand bien même un compromis serait trouvé, rien ne changerait.',
        portuguese: 'Ainda que um acordo seja encontrado, nada mudaria.',
      },
    ],
  } as GrammarBridgeResult;
  const concessionIssues = collectTeachingQualityIssues(concessionBridge, 'fr');
  assert(concessionIssues.some((i) => i.field === 'bridge.target' && i.severity === 'core' && i.problem.includes('même si')), 'bridge with même si + conditionnel is a core issue');
  assert(concessionIssues.some((i) => i.field === 'patterns[0].target' && i.problem.includes('imperfect subjunctive')), 'pattern translated with "seja" is flagged');

  // Bridge that taught only avoir beau + quitte à (first C1 generation).
  assert(
    missingConcessiveEssentials({
      insight: "Use 'avoir beau' para esforço inútil e 'quitte à' para risco aceito.",
      structureFormulas: [
        { label: 'Avoir beau + infinitif', formula: '[avoir] + [beau] + [infinitivo]', example: { target: 'Tu as beau crier, personne ne écoute.' } },
        { label: 'Quitte à + infinitif', formula: '[quitte à] + [infinitivo]', example: { target: 'Je vais parler, quitte à me fâcher.' } },
      ],
    }).join('|') === 'bien que / quoique + subjonctif|même si + indicatif',
    'avoir beau + quitte à bridge misses bien que and même si',
  );
  assert(
    missingConcessiveEssentials({
      explanation: ["Use 'même si' com indicativo.", "Use 'bien que' com subjonctif."],
    }).length === 0,
    'bridge contrasting bien que and même si is complete',
  );
  const thinConcessive = collectLocalBridgeIssues(
    { insight: "Use 'avoir beau'.", explanation: ['x'], bridge: { portuguese: 'Por mais que eu tente, não consigo.', target: "J'ai beau essayer, je n'y arrive pas.", difference: 'x' } } as GrammarBridgeResult,
    'fr',
    "Uso das estruturas concessivas avançadas 'avoir beau' e 'quitte à'.",
  );
  assert(thinConcessive.some((i) => i.severity === 'core' && i.problem.includes('bien que')), 'thin concessive bridge is regenerated');

  // Practice exercises from the C1 runs.
  assert(
    concessiveExerciseProblem({
      type: 'grammar-trap',
      data: {
        options: [
          { sentence: "Quand bien même ils signeraient un nouveau traité, l'application resterait incertaine.", translation: 'Ainda que assinassem um novo tratado, a aplicação permaneceria incerta.', isCorrect: true },
          { sentence: "Quand bien même ils signent un nouveau traité, l'application reste incertaine.", translation: 'x', isCorrect: false },
          { sentence: "Quand bien même ils signeraient un nouveau traité, l'application reste incertaine.", translation: 'x', isCorrect: false },
          { sentence: "Quand bien même ils signent un nouveau traité, l'application resterait incertaine.", translation: 'x', isCorrect: false },
        ],
      },
    })?.includes('main clause') === true,
    'grammar-trap whose "wrong" option only changes the main clause is dropped',
  );
  assert(
    concessiveExerciseProblem({
      type: 'grammar-trap',
      data: {
        options: [
          { sentence: "Même s'il y a des désaccords, ils négocient.", translation: 'Mesmo que haja desacordos, eles negociam.', isCorrect: true },
          { sentence: "Même s'il y ait des désaccords, ils négocient.", translation: 'x', isCorrect: false },
          { sentence: "Même s'il y aurait des désaccords, ils négocient.", translation: 'x', isCorrect: false },
          { sentence: "Même si qu'il y a des désaccords, ils négocient.", translation: 'x', isCorrect: false },
        ],
      },
    }) === null,
    'a clean même si grammar-trap is kept',
  );
  assert(
    concessiveExerciseProblem({
      type: 'grammar-trap',
      data: {
        options: [
          { sentence: 'Bien que le traité prévoie des aides, le doute persiste.', translation: 'x', isCorrect: true },
          { sentence: 'Bien que le traité prévoit des aides, le doute persiste.', translation: 'x', isCorrect: false },
          { sentence: 'Bien que le traité prévoie des aides, le doute persistait.', translation: 'x', isCorrect: false },
          { sentence: 'Bien que le traité prévoyait des aides, le doute persiste.', translation: 'x', isCorrect: false },
        ],
      },
    }) !== null,
    'bien que grammar-trap whose "wrong" option only changes the main-clause tense is dropped',
  );
  assert(
    concessiveExerciseProblem({
      type: 'fill-gap-production',
      data: { sentence: "___ qu'ils signent ce traité, l'impasse persiste.", blankWord: 'Quoi que', translation: 'x', acceptable_variants: ['Quoique'] },
    }) !== null,
    '"quoi que" and "quoique" are not the same answer',
  );
  assert(
    concessiveExerciseProblem({
      type: 'sentence-builder',
      data: {
        portuguese_sentence: 'Mesmo que eles encontrem uma solução, o comércio vai sofrer.',
        correctOrder: ['Quand', 'bien', 'même', 'ils', 'trouveraient', 'un', 'accord,', 'le', 'commerce', 'souffrirait.'],
        translation: 'Mesmo que eles encontrassem um acordo, o comércio sofreria.',
      },
    }) !== null,
    'sentence-builder prompting "encontrem" for quand bien même + conditionnel is dropped',
  );
  assert(
    concessiveExerciseProblem({
      type: 'reverse-translation',
      data: {
        portuguese_sentence: 'Mesmo que o gás continue caro, o governo recusa ceder.',
        target_translation: 'Même si le gaz reste cher, le gouvernement refuse de céder.',
      },
    }) === null,
    'même si reverse-translation is kept',
  );
  assert(
    concessiveExerciseProblem({
      type: 'error-correction',
      data: { corrected_sentence: "Même s'il serait tard, on continue.", translation: 'Mesmo que seja tarde, a gente continua.' },
    }) !== null,
    'error-correction whose "correct" sentence has même si + conditionnel is dropped',
  );

  // "igual ao português" — the opposite is true for concessive moods.
  assert(
    claimsConcessiveMoodMatchesPortuguese("Même si pede verbo no indicativo normal, igualzinho ao português quando dizemos 'mesmo que chova'."),
    '"même si … igualzinho ao português" is flagged',
  );
  assert(
    claimsConcessiveMoodMatchesPortuguese("Com 'quand bien même', o francês exige o modo conditionnel, igualzinho ao 'viesse/mudaria' do português."),
    '"quand bien même … igualzinho ao português" is flagged',
  );
  assert(
    !claimsConcessiveMoodMatchesPortuguese("O português usa subjuntivo depois de 'mesmo que', mas o francês usa indicativo depois de 'même si'."),
    'the true contrast is not flagged',
  );
  assert(
    !claimsConcessiveMoodMatchesPortuguese("Cuidado: o francês não usa subjuntivo com 'même si' igualzinho ao português!"),
    'a negated "igualzinho ao português" (French does NOT do it) is not flagged',
  );
  assert(
    !claimsConcessiveMoodMatchesPortuguese('Igual ao português, o francês põe o adjetivo depois do nome.'),
    'unrelated "igual ao português" is not flagged',
  );
  const sameAsPt = collectTeachingQualityIssues(
    {
      insight: 'Cada conectivo pede um tempo diferente.',
      explanation: ["Même si pede verbo no indicativo normal, igualzinho ao português quando dizemos 'mesmo que chova'."],
      decisionGuide: {
        questions: [
          {
            question: 'É uma hipótese bem improvável?',
            yesForm: 'quand bien même + conditionnel',
            example: { target: "Quand bien même il pleurait d'or, je refuserais.", portuguese: 'Ainda que chovesse ouro, eu recusaria.' },
          },
        ],
        otherwise: { form: 'même si + indicatif' },
      },
    } as GrammarBridgeResult,
    'fr',
  );
  assert(sameAsPt.some((i) => i.field === 'explanation' && i.severity === 'core'), '"igualzinho ao português" explanation is regenerated');
  assert(sameAsPt.some((i) => i.field === 'decisionGuide.questions[0]' && i.problem.includes('quand bien même')), 'decision-guide example "quand bien même il pleurait" is flagged');
  assert(
    concessiveExerciseProblem({
      type: 'translation-with-constraint',
      data: {
        portuguese_sentence: 'Ainda que as delegações votassem essas medidas, nada mudaria.',
        target_translation: 'Quand bien même les délégations voteraient ces mesures, rien ne changerait.',
        constraint_explanation: "O uso de 'Quand bien même' exige o conditionnel na oração principal e na subordinada, exatamente como no português.",
      },
    }) !== null,
    'practice explanation "exatamente como no português" is dropped',
  );

  // error-correction whose replacement does not give the corrected sentence (C1 run).
  assert(
    !isValidErrorCorrectionExercise({
      sentence_with_error: 'Même si la crise est grave, ils ont douter de la solution.',
      error_word: 'ont',
      correct_word: 'ont eu',
      corrected_sentence: 'Même si la crise est grave, ils ont eu des doutes sur la solution.',
      translation: 'Mesmo que a crise seja grave, eles tiveram dúvidas sobre a solução.',
      answer_mode: 'replace',
    } as never),
    'error-correction where correct_word does not produce corrected_sentence is dropped',
  );
  assert(
    isValidErrorCorrectionExercise({
      sentence_with_error: 'Quand bien même les délégations votent ces mesures, cela ne changerait rien.',
      error_word: 'votent',
      correct_word: 'voteraient',
      corrected_sentence: 'Quand bien même les délégations voteraient ces mesures, cela ne changerait rien.',
      translation: 'Ainda que as delegações votassem essas medidas, isso não mudaria nada.',
      answer_mode: 'replace',
    } as never),
    'consistent error-correction is kept',
  );

  assert(
    concessiveExerciseProblem({
      type: 'error-correction',
      data: {
        sentence_with_error: "Quand bien même il signerait l'accord, le soldat refuse de déposer les armes.",
        error_word: 'refuse',
        correct_word: 'refuserait',
        corrected_sentence: "Quand bien même il signerait l'accord, le soldat refuserait de déposer les armes.",
        translation: 'Ainda que ele assinasse o acordo, o soldado recusaria depor as armas.',
      },
    }) !== null,
    'error-correction that only conditionalises the main clause after quand bien même is dropped',
  );
  assert(
    concessiveExerciseProblem({
      type: 'error-correction',
      data: {
        sentence_with_error: 'Quand bien même les délégations votent ces mesures, cela ne changerait rien.',
        error_word: 'votent',
        correct_word: 'voteraient',
        corrected_sentence: 'Quand bien même les délégations voteraient ces mesures, cela ne changerait rien.',
        translation: 'Ainda que as delegações votassem essas medidas, isso não mudaria nada.',
      },
    }) === null,
    'error-correction fixing the verb right after quand bien même is kept',
  );
  assert(
    stripPromptEchoFromHint('QUANDO usar: para um esforço repetido que não dá em nada.') === 'Para um esforço repetido que não dá em nada.',
    '"QUANDO usar:" prompt echo is stripped from formula hints',
  );
  assert(
    stripPromptEchoFromHint('Para fatos reais que você admite; pede sempre o subjonctif. MAX 20 palavras.') ===
      'Para fatos reais que você admite; pede sempre o subjonctif.',
    '"MAX 20 palavras." prompt echo is stripped from formula hints',
  );

  if (failed > 0) {
    console.error(`\n${failed} check(s) failed`);
    process.exit(1);
  }
  console.log('\nAll teaching-quality checks passed');
}

void main();
