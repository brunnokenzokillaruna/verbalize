import type { GrammarBridgeResult } from '../types';

/**
 * What a good bridge for fr-b1-v5-230 ("Conditionnel présent: formação") looks
 * like in the formation template. Used by test-formation-bridge.ts to check
 * the gate and the screens without a Gemini call.
 */
export const FORMATION_FOCUS_230 =
  'Conditionnel présent: formação (radical do futuro + terminações do imparfait)';

export const FORMATION_BRIDGE_230: GrammarBridgeResult = {
  bridgeKind: 'formation',
  insight:
    'O conditionnel não é um tempo novo: ele junta duas coisas que você já sabe, o radical do futuro e o final do imparfait.',
  survivalTip: 'Futuro dá o radical, imparfait dá o final.',
  formation: {
    tenseLabel: 'conditionnel présent',
    anchorLine: 'O futuro dá o radical. O imparfait dá a terminação.',
    reuse: [
      { label: 'Futur simple', target: 'je ^^travailler^^ai', portuguese: 'eu trabalharei', takeaway: 'Daqui vem o radical: travailler-' },
      { label: 'Imparfait', target: 'je travaill^^ais^^', portuguese: 'eu trabalhava', takeaway: 'Daqui vem a terminação: -ais' },
    ],
    recipe: {
      steps: [
        'Pense no futuro com je (je travaillerai).',
        'Tire o -ai do final: sobra travailler-.',
        'Cole a terminação do imparfait: -ais, -ait, -ions…',
      ],
      examples: [
        { infinitive: 'parler', chain: ['parler', 'je parlerai', 'parler-', 'je parlerais'], portuguese: 'eu falaria' },
        { infinitive: 'finir', chain: ['finir', 'je finirai', 'finir-', 'je finirais'], portuguese: 'eu terminaria' },
        { infinitive: 'vendre', chain: ['vendre', 'je vendrai', 'vendr-', 'je vendrais'], portuguese: 'eu venderia' },
      ],
    },
    table: {
      infinitive: 'travailler',
      rows: [
        { pronoun: 'je', form: 'travaillerais', highlight: 'ais' },
        { pronoun: 'tu', form: 'travaillerais', highlight: 'ais' },
        { pronoun: 'il/elle/on', form: 'travaillerait', highlight: 'ait' },
        { pronoun: 'nous', form: 'travaillerions', highlight: 'ions' },
        { pronoun: 'vous', form: 'travailleriez', highlight: 'iez' },
        { pronoun: 'ils/elles', form: 'travailleraient', highlight: 'aient' },
      ],
      note: '-ais, -ait e -aient têm o mesmo som.',
    },
    lookalike: {
      title: 'Futur ou conditionnel?',
      pairs: [
        {
          left: { label: 'futur', target: 'Je travailler^^ai^^ lundi.', portuguese: 'Eu trabalharei na segunda.' },
          right: { label: 'conditionnel', target: 'Je travailler^^ais^^ lundi.', portuguese: 'Eu trabalharia na segunda.' },
        },
        {
          left: { label: 'futur', target: 'Je pourr^^ai^^ venir.', portuguese: 'Eu poderei vir.' },
          right: { label: 'conditionnel', target: 'Je pourr^^ais^^ venir.', portuguese: 'Eu poderia vir.' },
        },
      ],
      tip: 'Com je, só um -s separa: -rai promete, -rais imagina.',
    },
    irregulars: [
      { infinitive: 'être', stem: 'ser-', form: 'je serais', portuguese: 'eu seria' },
      { infinitive: 'avoir', stem: 'aur-', form: "j'aurais", portuguese: 'eu teria' },
      { infinitive: 'aller', stem: 'ir-', form: "j'irais", portuguese: 'eu iria' },
      { infinitive: 'faire', stem: 'fer-', form: 'je ferais', portuguese: 'eu faria' },
      { infinitive: 'pouvoir', stem: 'pourr-', form: 'je pourrais', portuguese: 'eu poderia' },
      { infinitive: 'vouloir', stem: 'voudr-', form: 'je voudrais', portuguese: 'eu queria' },
      { infinitive: 'savoir', stem: 'saur-', form: 'je saurais', portuguese: 'eu saberia' },
      { infinitive: 'venir', stem: 'viendr-', form: 'je viendrais', portuguese: 'eu viria' },
      { infinitive: 'voir', stem: 'verr-', form: 'je verrais', portuguese: 'eu veria' },
    ],
    practice: [
      {
        prompt: 'nous + finir → ?',
        options: ['nous finissions', 'nous finirions', 'nous finirons'],
        correctIndex: 1,
        explanation: 'Radical do futuro (finir-) + -ions do imparfait.',
      },
      {
        prompt: 'je + pouvoir → ?',
        options: ['je pouvrais', 'je pourrai', 'je pourrais'],
        correctIndex: 2,
        explanation: 'O radical é pourr-, e com je o final é -ais.',
      },
      {
        prompt: 'ils + être → ?',
        options: ['ils seraient', 'ils étaient', 'ils seront'],
        correctIndex: 0,
        explanation: 'Radical ser- + -aient.',
      },
    ],
    usage: [
      { label: 'Pedido educado', target: "Je ^^voudrais^^ un café, s'il vous plaît.", portuguese: 'Eu queria um café, por favor.' },
      { label: 'Hipótese', target: 'À ta place, je ^^travaillerais^^ moins.', portuguese: 'No seu lugar, eu trabalharia menos.' },
    ],
  },
  brazilianTrap: {
    wrong: 'Je pouvrais vous aider.',
    right: 'Je pourrais vous aider.',
    wrongPortuguese: 'Eu poderia ajudar você.',
    rightPortuguese: 'Eu poderia ajudar você.',
    subtitle: 'O radical vem do futuro',
    explanation: 'O radical de pouvoir no futuro é pourr-, não pouv-. Por isso: je pourrais.',
  },
  retentionCheck: {
    question: "Como fica 'nós trabalharíamos'?",
    options: ['nous travaillions', 'nous travaillerions', 'nous travaillerons'],
    correctIndex: 1,
  },
  dialogueExample: {
    target: 'Je travaillerais plutôt en début de semaine.',
    portuguese: 'Eu trabalharia de preferência no início da semana.',
  },
};
