/** Sample bridges (copied from test-verify-grammar-bridge and test-lesson-teaching-quality) for robustness tests. */
import type { GrammarBridgeResult } from '../types';
export const B1: GrammarBridgeResult = {
  insight: 'Em francês, il faut é regra geral; devoir é obrigação sua.',
  analogy: 'Pensa assim: il faut = cartaz na parede; devoir = sua tarefa.',
  explanation: [
    'Regra geral: Il faut + infinitivo.',
    'Obrigação pessoal: sujeito + devoir + infinitivo.',
  ],
  survivalTip: 'Regra geral? Il faut. Sua? Je dois.',
  structureFormulas: [
    {
      label: 'Necessidade geral',
      hint: 'Quando é regra pra todo mundo',
      formula: '[il faut] + [infinitivo]',
      example: { target: 'Il faut ranger.', portuguese: 'É preciso organizar.' },
    },
    {
      label: 'Obrigação pessoal',
      hint: 'Quando a obrigação é sua',
      formula: '[Sujeito] + [devoir] + [infinitivo]',
      example: { target: 'Je dois ranger.', portuguese: 'Eu preciso organizar.' },
    },
  ],
  bridge: {
    portuguese: 'A gente ^^tem que^^ organizar.',
    target: 'Il ^^faut^^ organiser.',
    difference: 'Francês usa il faut sem sujeito pessoal.',
  },
  patterns: [
    { label: 'Geral', target: 'Il faut partir.', portuguese: 'É preciso partir.' },
    { label: 'Pessoal', target: 'Je dois partir.', portuguese: 'Eu preciso partir.' },
  ],
  additionalExamples: [
    { target: 'Il faut attendre.', portuguese: 'É preciso esperar.' },
    { target: 'Tu dois étudier.', portuguese: 'Você precisa estudar.' },
  ],
  brazilianTrap: {
    wrong: 'Il dois organiser.',
    right: 'Il faut organiser.',
    wrongPortuguese: 'Ele deve organizar (tradução direta errada).',
    rightPortuguese: 'É preciso organizar.',
    explanation: 'Il dois mistura devoir com o sujeito errado.',
  },
  retentionCheck: {
    question: 'Como você diria obrigação pessoal "eu preciso partir"?',
    options: ['Il faut partir.', 'Je dois partir.'],
    correctIndex: 1,
  },
  dialogueExample: {
    target: 'Il faut organiser la fête.',
    portuguese: 'É preciso organizar a festa.',
  },
};
export const B2: GrammarBridgeResult = {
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
