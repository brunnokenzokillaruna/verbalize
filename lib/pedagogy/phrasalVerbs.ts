import type { HookResult, LessonTag, ProficiencyLevel, SupportedLanguage } from '@/types';
import { hashSeed, seededShuffle } from '@/lib/pedagogy/nativePhrases';

/**
 * English phrasal verbs — piggybacked into every English lesson (Hook / Practice / SRS).
 *
 * Native speakers reach for "find out", "pick up" and "run out of" far more often than for
 * "discover", "collect" or "exhaust", and Brazilians tend to avoid them. A few dedicated
 * lessons are not enough: each English dialogue uses one or two phrasal verbs that fit
 * its scene, so the learner meets them all the time.
 */

export type PhrasalTopic =
  | 'routine'
  | 'home'
  | 'travel'
  | 'city'
  | 'shopping'
  | 'food'
  | 'phone'
  | 'work'
  | 'health'
  | 'social'
  | 'feelings'
  | 'money'
  | 'study'
  | 'problems'
  | 'ideas'
  | 'general';

export type PhrasalVerb = {
  /** Base form: verb + particle(s), e.g. "pick up", "run out of". */
  phrase: string;
  translationPt: string;
  /** Earliest CEFR where it is fair game in prompts. */
  minLevel: ProficiencyLevel;
  topics: PhrasalTopic[];
  /** The object can sit between verb and particle ("pick it up"). */
  separable?: boolean;
  /**
   * Suggest it, but never detect it in a dialogue: the same words are often not the phrasal verb
   * ("come on Friday", "go over there", "get in touch").
   */
  noDetect?: boolean;
};

const LEVEL_RANK: Record<ProficiencyLevel, number> = { A1: 0, A2: 1, B1: 2, B2: 3, C1: 4, C2: 5 };

export const ENGLISH_PHRASAL_VERBS: readonly PhrasalVerb[] = [
  // ── A1: the everyday core ─────────────────────────────────────────────
  { phrase: 'wake up', translationPt: 'acordar', minLevel: 'A1', topics: ['routine'] },
  { phrase: 'get up', translationPt: 'levantar (da cama)', minLevel: 'A1', topics: ['routine'] },
  { phrase: 'sit down', translationPt: 'sentar', minLevel: 'A1', topics: ['home', 'work', 'food', 'general'] },
  { phrase: 'stand up', translationPt: 'levantar (ficar de pé)', minLevel: 'A1', topics: ['general'] },
  { phrase: 'come in', translationPt: 'entrar', minLevel: 'A1', topics: ['home', 'work', 'general'] },
  { phrase: 'come back', translationPt: 'voltar', minLevel: 'A1', topics: ['travel', 'home', 'general'] },
  { phrase: 'go out', translationPt: 'sair (para se divertir)', minLevel: 'A1', topics: ['social', 'city'] },
  { phrase: 'turn on', translationPt: 'ligar (aparelho, luz)', minLevel: 'A1', topics: ['home', 'phone'], separable: true },
  { phrase: 'turn off', translationPt: 'desligar (aparelho, luz)', minLevel: 'A1', topics: ['home', 'phone'], separable: true },
  { phrase: 'put on', translationPt: 'vestir, pôr (roupa)', minLevel: 'A1', topics: ['shopping', 'routine'], separable: true },
  { phrase: 'take off', translationPt: 'tirar (roupa); decolar', minLevel: 'A1', topics: ['shopping', 'travel'], separable: true },
  { phrase: 'try on', translationPt: 'experimentar (roupa)', minLevel: 'A1', topics: ['shopping'], separable: true },
  { phrase: 'pick up', translationPt: 'buscar (alguém); pegar', minLevel: 'A1', topics: ['travel', 'city', 'phone', 'general'], separable: true },
  { phrase: 'check in', translationPt: 'fazer o check-in', minLevel: 'A1', topics: ['travel'] },
  { phrase: 'check out', translationPt: 'fazer o check-out; dar uma olhada', minLevel: 'A1', topics: ['travel', 'shopping'] },
  { phrase: 'call back', translationPt: 'retornar a ligação', minLevel: 'A1', topics: ['phone', 'work'], separable: true },
  { phrase: 'hurry up', translationPt: 'se apressar', minLevel: 'A1', topics: ['routine', 'travel', 'general'] },
  { phrase: 'slow down', translationPt: 'ir mais devagar', minLevel: 'A1', topics: ['city', 'general'] },
  { phrase: 'go back', translationPt: 'voltar (para lá)', minLevel: 'A1', topics: ['travel', 'city'] },
  { phrase: 'get in', translationPt: 'entrar (no carro, táxi)', minLevel: 'A1', topics: ['travel', 'city'], noDetect: true },
  { phrase: 'get out', translationPt: 'sair (do carro); sair', minLevel: 'A1', topics: ['travel', 'city'] },
  { phrase: 'look for', translationPt: 'procurar', minLevel: 'A1', topics: ['shopping', 'city', 'home', 'work'] },
  { phrase: 'eat out', translationPt: 'comer fora', minLevel: 'A1', topics: ['food', 'social'] },
  { phrase: 'write down', translationPt: 'anotar', minLevel: 'A1', topics: ['work', 'study', 'phone'], separable: true },

  // ── A2 ────────────────────────────────────────────────────────────────
  { phrase: 'get on', translationPt: 'embarcar, subir (no ônibus, trem)', minLevel: 'A2', topics: ['travel', 'city'] },
  { phrase: 'get off', translationPt: 'descer (do ônibus, trem)', minLevel: 'A2', topics: ['travel', 'city'] },
  { phrase: 'drop off', translationPt: 'deixar (alguém ou algo num lugar)', minLevel: 'A2', topics: ['travel', 'city', 'routine'], separable: true },
  { phrase: 'get back', translationPt: 'voltar; receber de volta', minLevel: 'A2', topics: ['travel', 'home', 'shopping'] },
  { phrase: 'set off', translationPt: 'partir (pegar a estrada)', minLevel: 'B1', topics: ['travel'] },
  { phrase: 'fill out', translationPt: 'preencher (formulário)', minLevel: 'A2', topics: ['money', 'work', 'travel', 'health'], separable: true },
  { phrase: 'sign up', translationPt: 'se inscrever, se cadastrar', minLevel: 'A2', topics: ['phone', 'study', 'social'] },
  { phrase: 'log in', translationPt: 'entrar (na conta)', minLevel: 'A2', topics: ['phone'] },
  { phrase: 'log out', translationPt: 'sair (da conta)', minLevel: 'A2', topics: ['phone'] },
  { phrase: 'hang up', translationPt: 'desligar (o telefone)', minLevel: 'A2', topics: ['phone'] },
  { phrase: 'turn up', translationPt: 'aumentar (volume); aparecer', minLevel: 'A2', topics: ['home', 'phone', 'social'], separable: true },
  { phrase: 'turn down', translationPt: 'abaixar (volume); recusar', minLevel: 'A2', topics: ['home', 'phone', 'work'], separable: true },
  { phrase: 'move in', translationPt: 'se mudar (para um lugar)', minLevel: 'A2', topics: ['home'] },
  { phrase: 'move out', translationPt: 'se mudar (de um lugar)', minLevel: 'A2', topics: ['home'] },
  { phrase: 'clean up', translationPt: 'arrumar, limpar', minLevel: 'A2', topics: ['home'], separable: true },
  { phrase: 'throw away', translationPt: 'jogar fora', minLevel: 'A2', topics: ['home', 'food'], separable: true },
  { phrase: 'put away', translationPt: 'guardar', minLevel: 'A2', topics: ['home'], separable: true },
  { phrase: 'run out of', translationPt: 'ficar sem, acabar (algo)', minLevel: 'A2', topics: ['food', 'shopping', 'problems', 'money'] },
  { phrase: 'break down', translationPt: 'quebrar, enguiçar', minLevel: 'A2', topics: ['problems', 'travel', 'phone'] },
  { phrase: 'find out', translationPt: 'descobrir, ficar sabendo', minLevel: 'A2', topics: ['problems', 'general', 'study'], separable: true },
  { phrase: 'look up', translationPt: 'procurar (informação)', minLevel: 'A2', topics: ['study', 'phone'], separable: true },
  { phrase: 'hang out', translationPt: 'sair, passar tempo junto', minLevel: 'A2', topics: ['social'] },
  { phrase: 'show up', translationPt: 'aparecer, chegar', minLevel: 'A2', topics: ['social', 'work'] },
  { phrase: 'grow up', translationPt: 'crescer (ser criado)', minLevel: 'A2', topics: ['study', 'social'] },
  { phrase: 'lie down', translationPt: 'deitar', minLevel: 'A2', topics: ['health', 'routine'] },
  { phrase: 'throw up', translationPt: 'vomitar', minLevel: 'A2', topics: ['health'] },
  { phrase: 'pass out', translationPt: 'desmaiar', minLevel: 'B1', topics: ['health'] },
  { phrase: 'pay back', translationPt: 'devolver (dinheiro), pagar de volta', minLevel: 'A2', topics: ['money', 'social'], separable: true },
  { phrase: 'take back', translationPt: 'devolver (na loja)', minLevel: 'A2', topics: ['shopping'], separable: true },
  { phrase: 'give back', translationPt: 'devolver', minLevel: 'A2', topics: ['shopping', 'social'], separable: true },
  { phrase: 'set up', translationPt: 'configurar, montar; marcar', minLevel: 'A2', topics: ['phone', 'work', 'home'], separable: true },
  { phrase: 'plug in', translationPt: 'ligar na tomada', minLevel: 'A2', topics: ['phone', 'home'], separable: true },
  { phrase: 'cheer up', translationPt: 'animar(-se)', minLevel: 'A2', topics: ['feelings', 'social'], separable: true },
  { phrase: 'calm down', translationPt: 'se acalmar', minLevel: 'A2', topics: ['feelings', 'problems'] },
  { phrase: 'look after', translationPt: 'cuidar de', minLevel: 'A2', topics: ['home', 'health', 'social'] },

  // ── B1 ────────────────────────────────────────────────────────────────
  { phrase: 'get along', translationPt: 'se dar bem', minLevel: 'B1', topics: ['social', 'feelings', 'work'] },
  { phrase: 'break up', translationPt: 'terminar (namoro)', minLevel: 'B1', topics: ['feelings', 'social'] },
  { phrase: 'make up', translationPt: 'fazer as pazes; inventar', minLevel: 'B1', topics: ['feelings', 'social'] },
  { phrase: 'give up', translationPt: 'desistir; largar (um hábito)', minLevel: 'B1', topics: ['health', 'feelings', 'study', 'general'] },
  { phrase: 'work out', translationPt: 'malhar; dar certo; resolver', minLevel: 'B1', topics: ['health', 'problems'], separable: true },
  { phrase: 'figure out', translationPt: 'entender, descobrir como', minLevel: 'B1', topics: ['problems', 'study', 'phone', 'ideas'], separable: true },
  { phrase: 'sort out', translationPt: 'resolver, organizar', minLevel: 'B1', topics: ['problems', 'work', 'money'], separable: true },
  { phrase: 'deal with', translationPt: 'lidar com', minLevel: 'B1', topics: ['problems', 'work', 'feelings'] },
  { phrase: 'put off', translationPt: 'adiar', minLevel: 'B1', topics: ['work', 'study', 'social'], separable: true },
  { phrase: 'call off', translationPt: 'cancelar', minLevel: 'B1', topics: ['work', 'social', 'travel'], separable: true },
  { phrase: 'carry on', translationPt: 'continuar', minLevel: 'B1', topics: ['general', 'work'] },
  { phrase: 'end up', translationPt: 'acabar (fazendo / em algum lugar)', minLevel: 'B1', topics: ['travel', 'problems', 'general'] },
  { phrase: 'look forward to', translationPt: 'estar ansioso por', minLevel: 'B1', topics: ['social', 'travel', 'work'] },
  { phrase: 'come up with', translationPt: 'ter (uma ideia), bolar', minLevel: 'B1', topics: ['ideas', 'work'] },
  { phrase: 'catch up', translationPt: 'colocar o papo em dia; alcançar', minLevel: 'B1', topics: ['social', 'study', 'work'] },
  { phrase: 'cut down on', translationPt: 'diminuir, consumir menos', minLevel: 'B1', topics: ['health', 'money', 'food'] },
  { phrase: 'take up', translationPt: 'começar (um hobby); ocupar', minLevel: 'B1', topics: ['social', 'health'], separable: true },
  { phrase: 'go through', translationPt: 'passar por (dificuldade); revisar', minLevel: 'B1', topics: ['feelings', 'problems', 'work'] },
  { phrase: 'get over', translationPt: 'superar, se recuperar de', minLevel: 'B1', topics: ['feelings', 'health'] },
  { phrase: 'point out', translationPt: 'apontar, observar', minLevel: 'B1', topics: ['ideas', 'work'], separable: true },
  { phrase: 'turn out', translationPt: 'acabar sendo, revelar-se', minLevel: 'B1', topics: ['problems', 'general', 'ideas'] },
  { phrase: 'hold on', translationPt: 'esperar um pouco; aguentar', minLevel: 'B1', topics: ['phone', 'general'] },
  { phrase: 'rip off', translationPt: 'passar a perna, cobrar caro demais', minLevel: 'B1', topics: ['shopping', 'money'], separable: true },
  { phrase: 'shop around', translationPt: 'pesquisar preço', minLevel: 'B1', topics: ['shopping', 'money'] },
  { phrase: 'save up', translationPt: 'juntar dinheiro', minLevel: 'B1', topics: ['money', 'travel'] },
  { phrase: 'apply for', translationPt: 'se candidatar a', minLevel: 'B1', topics: ['work', 'study'] },
  { phrase: 'drop out', translationPt: 'abandonar (curso, competição)', minLevel: 'B1', topics: ['study'] },
  { phrase: 'brush up on', translationPt: 'dar uma revisada em', minLevel: 'B1', topics: ['study', 'work'] },
  { phrase: 'fall behind', translationPt: 'ficar para trás, atrasar', minLevel: 'B1', topics: ['study', 'work'] },
  { phrase: 'go off', translationPt: 'tocar (alarme); estragar', minLevel: 'B1', topics: ['routine', 'food', 'home'] },
  { phrase: 'run into', translationPt: 'esbarrar com, encontrar por acaso', minLevel: 'B1', topics: ['social', 'city', 'problems'] },
  { phrase: 'let down', translationPt: 'decepcionar', minLevel: 'B1', topics: ['feelings', 'social'], separable: true },
  { phrase: 'mess up', translationPt: 'estragar, fazer besteira', minLevel: 'B1', topics: ['problems', 'feelings'], separable: true },
  { phrase: 'hold up', translationPt: 'atrasar, segurar', minLevel: 'B1', topics: ['travel', 'problems'], separable: true },

  // ── B2+ ───────────────────────────────────────────────────────────────
  { phrase: 'put up with', translationPt: 'aguentar, tolerar', minLevel: 'B2', topics: ['feelings', 'problems', 'work'] },
  { phrase: 'look into', translationPt: 'investigar, verificar', minLevel: 'B2', topics: ['problems', 'work', 'ideas'] },
  { phrase: 'back out', translationPt: 'voltar atrás (num acordo)', minLevel: 'B2', topics: ['work', 'money'] },
  { phrase: 'follow up', translationPt: 'dar continuidade, retomar o contato', minLevel: 'B2', topics: ['work', 'phone'] },
  { phrase: 'lay off', translationPt: 'demitir (por corte)', minLevel: 'B2', topics: ['work', 'money'] },
  { phrase: 'take on', translationPt: 'assumir (tarefa); contratar', minLevel: 'B2', topics: ['work'], separable: true },
  { phrase: 'bring up', translationPt: 'mencionar, tocar no assunto; criar (filhos)', minLevel: 'B2', topics: ['ideas', 'social', 'work'], separable: true },
  { phrase: 'rule out', translationPt: 'descartar (possibilidade)', minLevel: 'B2', topics: ['ideas', 'problems', 'health'], separable: true },
  { phrase: 'stand out', translationPt: 'se destacar', minLevel: 'B2', topics: ['work', 'ideas', 'social'] },
  { phrase: 'go along with', translationPt: 'concordar com, ir na onda de', minLevel: 'B2', topics: ['ideas', 'social'] },
  { phrase: 'back up', translationPt: 'apoiar; fazer backup', minLevel: 'B2', topics: ['ideas', 'phone', 'work'], separable: true },
  { phrase: 'live up to', translationPt: 'corresponder a (expectativa)', minLevel: 'B2', topics: ['feelings', 'work', 'ideas'] },
  { phrase: 'come across', translationPt: 'encontrar por acaso; passar (uma impressão)', minLevel: 'B2', topics: ['ideas', 'study', 'social'] },
  { phrase: 'carry out', translationPt: 'realizar, executar', minLevel: 'B2', topics: ['work', 'study', 'ideas'], separable: true },
  { phrase: 'set aside', translationPt: 'reservar, deixar de lado', minLevel: 'B2', topics: ['money', 'work'], separable: true },
  { phrase: 'cut back', translationPt: 'cortar gastos, reduzir', minLevel: 'B2', topics: ['money', 'work'] },
  { phrase: 'talk into', translationPt: 'convencer a', minLevel: 'B2', topics: ['social', 'ideas'] },
  { phrase: 'wind down', translationPt: 'relaxar, desacelerar', minLevel: 'B2', topics: ['health', 'routine'] },
  { phrase: 'roll out', translationPt: 'lançar, implementar', minLevel: 'C1', topics: ['work'], separable: true },
  { phrase: 'iron out', translationPt: 'acertar (os detalhes, problemas)', minLevel: 'C1', topics: ['work', 'problems'], separable: true },
  { phrase: 'play down', translationPt: 'minimizar', minLevel: 'C1', topics: ['ideas', 'work'], separable: true },
  { phrase: 'boil down to', translationPt: 'se resumir a', minLevel: 'C1', topics: ['ideas'] },
  { phrase: 'account for', translationPt: 'explicar; representar (uma parte)', minLevel: 'C1', topics: ['ideas', 'money'] },
  { phrase: 'brush off', translationPt: 'ignorar, desconsiderar', minLevel: 'C1', topics: ['feelings', 'ideas'], separable: true },
  // ── Everyday extras: casa, rua, celular, amigos, trabalho ────────────────
  { phrase: 'come on', translationPt: 'vamos!; anda!; fala sério', minLevel: 'A1', topics: ['general'], noDetect: true },
  { phrase: 'come over', translationPt: 'vir (à casa de alguém)', minLevel: 'A2', topics: ['social', 'home'] },
  { phrase: 'stay up', translationPt: 'ficar acordado até tarde', minLevel: 'A2', topics: ['routine', 'social'] },
  { phrase: 'sleep in', translationPt: 'dormir até mais tarde', minLevel: 'A2', topics: ['routine'] },
  { phrase: 'tidy up', translationPt: 'arrumar (a bagunça)', minLevel: 'A2', topics: ['home'], separable: true },
  { phrase: 'wash up', translationPt: 'lavar a louça; se lavar', minLevel: 'A2', topics: ['home', 'food'] },
  { phrase: 'chop up', translationPt: 'picar (em pedaços)', minLevel: 'A2', topics: ['food'], separable: true },
  { phrase: 'warm up', translationPt: 'esquentar; aquecer (antes do exercício)', minLevel: 'A2', topics: ['food', 'health'], separable: true },
  { phrase: 'heat up', translationPt: 'esquentar (comida)', minLevel: 'A2', topics: ['food'], separable: true },
  { phrase: 'cool down', translationPt: 'esfriar; se acalmar', minLevel: 'A2', topics: ['food', 'feelings', 'health'] },
  { phrase: 'fill up', translationPt: 'encher (o tanque, o copo)', minLevel: 'A2', topics: ['food', 'travel'], separable: true },
  { phrase: 'top up', translationPt: 'recarregar (saldo, créditos)', minLevel: 'B1', topics: ['phone', 'money'], separable: true },
  { phrase: 'switch on', translationPt: 'ligar (aparelho, luz)', minLevel: 'A2', topics: ['home', 'phone'], separable: true },
  { phrase: 'switch off', translationPt: 'desligar (aparelho, luz)', minLevel: 'A2', topics: ['home', 'phone'], separable: true },
  { phrase: 'turn around', translationPt: 'virar, dar meia-volta', minLevel: 'A2', topics: ['city', 'travel'] },
  { phrase: 'go ahead', translationPt: 'pode ir; vá em frente', minLevel: 'A2', topics: ['general', 'work'] },
  { phrase: 'go away', translationPt: 'ir embora; passar (dor, problema)', minLevel: 'A2', topics: ['general', 'health'] },
  { phrase: 'run away', translationPt: 'fugir', minLevel: 'A2', topics: ['problems'] },
  { phrase: 'walk around', translationPt: 'andar por aí, dar uma volta', minLevel: 'A2', topics: ['city', 'travel'] },
  { phrase: 'look around', translationPt: 'dar uma olhada (no lugar)', minLevel: 'A2', topics: ['shopping', 'travel', 'city'] },
  { phrase: 'watch out', translationPt: 'cuidado!; ficar atento', minLevel: 'A2', topics: ['city', 'general', 'problems'] },
  { phrase: 'hang on', translationPt: 'espera aí; segura aí', minLevel: 'A2', topics: ['phone', 'general'] },
  { phrase: 'speak up', translationPt: 'falar mais alto; se manifestar', minLevel: 'A2', topics: ['phone', 'work'] },
  { phrase: 'text back', translationPt: 'responder a mensagem', minLevel: 'A2', topics: ['phone'], separable: true },
  { phrase: 'get through', translationPt: 'conseguir falar (ao telefone); passar por', minLevel: 'B1', topics: ['phone', 'problems'] },
  { phrase: 'pick out', translationPt: 'escolher', minLevel: 'A2', topics: ['shopping'], separable: true },
  { phrase: 'sell out', translationPt: 'esgotar', minLevel: 'B1', topics: ['shopping', 'social'] },
  { phrase: 'pay off', translationPt: 'quitar (dívida); valer a pena', minLevel: 'B1', topics: ['money'], separable: true },
  { phrase: 'add up', translationPt: 'somar; fazer sentido', minLevel: 'B1', topics: ['money', 'ideas'] },
  { phrase: 'split up', translationPt: 'se separar; dividir', minLevel: 'B1', topics: ['feelings', 'social', 'money'], separable: true },
  { phrase: 'sign in', translationPt: 'entrar (na conta); registrar entrada', minLevel: 'A2', topics: ['phone', 'work'] },
  { phrase: 'print out', translationPt: 'imprimir', minLevel: 'A2', topics: ['work', 'study'], separable: true },
  { phrase: 'scroll down', translationPt: 'rolar a tela para baixo', minLevel: 'A2', topics: ['phone'] },
  { phrase: 'zoom in', translationPt: 'dar zoom, aproximar', minLevel: 'B1', topics: ['phone'] },
  { phrase: 'shut down', translationPt: 'desligar (computador); fechar (empresa)', minLevel: 'B1', topics: ['phone', 'work'], separable: true },
  { phrase: 'hand in', translationPt: 'entregar (trabalho, documento)', minLevel: 'A2', topics: ['study', 'work'], separable: true },
  { phrase: 'hand out', translationPt: 'distribuir', minLevel: 'B1', topics: ['study', 'work'], separable: true },
  { phrase: 'go over', translationPt: 'revisar, repassar', minLevel: 'B1', topics: ['study', 'work'], noDetect: true },
  { phrase: 'think over', translationPt: 'pensar bem em', minLevel: 'B1', topics: ['ideas'], separable: true },
  { phrase: 'get by', translationPt: 'se virar (com pouco)', minLevel: 'B1', topics: ['money', 'general'] },
  { phrase: 'get around', translationPt: 'se locomover; circular', minLevel: 'B1', topics: ['travel', 'city'] },
  { phrase: 'get together', translationPt: 'se reunir', minLevel: 'A2', topics: ['social'] },
  { phrase: 'meet up', translationPt: 'se encontrar (com amigos)', minLevel: 'A2', topics: ['social'] },
  { phrase: 'drop by', translationPt: 'dar uma passada', minLevel: 'B1', topics: ['social', 'home'] },
  { phrase: 'stop by', translationPt: 'dar uma passada', minLevel: 'A2', topics: ['social', 'city'] },
  { phrase: 'head out', translationPt: 'sair, ir embora', minLevel: 'B1', topics: ['social', 'travel'] },
  { phrase: 'head back', translationPt: 'voltar', minLevel: 'B1', topics: ['travel', 'city'] },
  { phrase: 'chill out', translationPt: 'relaxar, ficar de boa', minLevel: 'B1', topics: ['social', 'feelings'] },
  { phrase: 'freak out', translationPt: 'surtar, entrar em pânico', minLevel: 'B1', topics: ['feelings', 'problems'] },
  { phrase: 'show off', translationPt: 'se exibir, se gabar', minLevel: 'B1', topics: ['social'], separable: true },
  { phrase: 'kick off', translationPt: 'começar (evento, reunião)', minLevel: 'B1', topics: ['work', 'social'], separable: true },
  { phrase: 'wrap up', translationPt: 'encerrar, finalizar', minLevel: 'B1', topics: ['work'], separable: true },
  { phrase: 'fix up', translationPt: 'consertar, reformar', minLevel: 'B1', topics: ['home'], separable: true },
  { phrase: 'put together', translationPt: 'montar, organizar', minLevel: 'B1', topics: ['home', 'work'], separable: true },
  { phrase: 'take apart', translationPt: 'desmontar', minLevel: 'B1', topics: ['home'], separable: true },
  { phrase: 'fall apart', translationPt: 'desmoronar, cair aos pedaços', minLevel: 'B1', topics: ['problems', 'feelings'] },
  { phrase: 'fall down', translationPt: 'cair (no chão)', minLevel: 'A2', topics: ['health', 'problems'] },
  { phrase: 'trip over', translationPt: 'tropeçar em', minLevel: 'B1', topics: ['health', 'problems'] },
  { phrase: 'come down with', translationPt: 'pegar (uma doença)', minLevel: 'B1', topics: ['health'] },
  { phrase: 'feel up to', translationPt: 'estar disposto a, se sentir capaz de', minLevel: 'B2', topics: ['health', 'feelings'] },
  { phrase: 'cut out', translationPt: 'cortar (da dieta); parar com', minLevel: 'B1', topics: ['health', 'food'], separable: true },
  { phrase: 'order in', translationPt: 'pedir comida em casa', minLevel: 'B1', topics: ['food', 'home'] },
  { phrase: 'take out', translationPt: 'tirar; levar para sair; pedir para viagem', minLevel: 'A2', topics: ['food', 'social', 'home'], separable: true },
  { phrase: 'put down', translationPt: 'pôr no chão; largar', minLevel: 'A2', topics: ['home', 'general'], separable: true },
  { phrase: 'take away', translationPt: 'tirar, levar embora', minLevel: 'A2', topics: ['general'], separable: true },
  { phrase: 'bring back', translationPt: 'trazer de volta', minLevel: 'A2', topics: ['shopping', 'travel'], separable: true },
  { phrase: 'get rid of', translationPt: 'se livrar de', minLevel: 'B1', topics: ['home', 'problems'] },
  { phrase: 'keep up', translationPt: 'acompanhar o ritmo; manter', minLevel: 'B1', topics: ['study', 'work'] },
  { phrase: 'keep on', translationPt: 'continuar (fazendo)', minLevel: 'B1', topics: ['general'] },
  { phrase: 'count on', translationPt: 'contar com', minLevel: 'B1', topics: ['social', 'work'] },
  { phrase: 'mix up', translationPt: 'confundir, trocar', minLevel: 'B1', topics: ['problems', 'study'], separable: true },
  { phrase: 'bump into', translationPt: 'esbarrar com, encontrar por acaso', minLevel: 'B1', topics: ['social', 'city'] },
  { phrase: 'ask out', translationPt: 'chamar para sair', minLevel: 'B1', topics: ['social', 'feelings'], separable: true },
  { phrase: 'go out with', translationPt: 'sair com, namorar', minLevel: 'B1', topics: ['social', 'feelings'] },
  { phrase: 'settle down', translationPt: 'sossegar; se estabelecer', minLevel: 'B2', topics: ['home', 'feelings'] },
  { phrase: 'look up to', translationPt: 'admirar', minLevel: 'B2', topics: ['feelings', 'social'] },
  { phrase: 'look down on', translationPt: 'menosprezar', minLevel: 'B2', topics: ['feelings', 'social'] },
  { phrase: 'fit in', translationPt: 'se encaixar, se enturmar', minLevel: 'B1', topics: ['social', 'feelings'] },
  { phrase: 'stick around', translationPt: 'ficar por perto, ficar mais um pouco', minLevel: 'B1', topics: ['social'] },
  { phrase: 'line up', translationPt: 'fazer fila; alinhar', minLevel: 'A2', topics: ['city', 'shopping'] },
  { phrase: 'pull over', translationPt: 'encostar (o carro)', minLevel: 'B1', topics: ['travel', 'city'] },
  { phrase: 'speed up', translationPt: 'acelerar', minLevel: 'A2', topics: ['travel', 'city'] },
  { phrase: 'run over', translationPt: 'atropelar; passar do tempo', minLevel: 'B1', topics: ['travel', 'problems'] },
  { phrase: 'fill in', translationPt: 'preencher; substituir (alguém)', minLevel: 'B1', topics: ['work'], separable: true },
  { phrase: 'take over', translationPt: 'assumir (o controle, o cargo)', minLevel: 'B2', topics: ['work'] },
  { phrase: 'step down', translationPt: 'renunciar, deixar o cargo', minLevel: 'B2', topics: ['work'] },
  { phrase: 'burn out', translationPt: 'esgotar-se (de cansaço)', minLevel: 'B2', topics: ['work', 'health'] },
  { phrase: 'reach out', translationPt: 'entrar em contato, procurar', minLevel: 'B1', topics: ['work', 'phone', 'social'] },
  { phrase: 'get back to', translationPt: 'retornar (o contato)', minLevel: 'B1', topics: ['work', 'phone'] },
  { phrase: 'pull off', translationPt: 'conseguir (algo difícil)', minLevel: 'B2', topics: ['work', 'problems'], separable: true },
  { phrase: 'turn into', translationPt: 'virar, transformar-se em', minLevel: 'B1', topics: ['general'] },
  { phrase: 'give in', translationPt: 'ceder, dar o braço a torcer', minLevel: 'B1', topics: ['feelings', 'ideas'] },
  { phrase: 'hold back', translationPt: 'segurar, conter', minLevel: 'B2', topics: ['feelings'], separable: true },
  { phrase: 'open up', translationPt: 'se abrir (sobre sentimentos)', minLevel: 'B1', topics: ['feelings', 'social'] },
  { phrase: 'stress out', translationPt: 'estressar', minLevel: 'B1', topics: ['feelings', 'work'], separable: true },
  { phrase: 'wear out', translationPt: 'gastar, desgastar; cansar', minLevel: 'B1', topics: ['shopping', 'health'], separable: true },
  { phrase: 'dress up', translationPt: 'se arrumar; se fantasiar', minLevel: 'A2', topics: ['social', 'shopping'] },
  { phrase: 'zip up', translationPt: 'fechar o zíper', minLevel: 'A2', topics: ['shopping'], separable: true },
  { phrase: 'pack up', translationPt: 'arrumar as coisas, empacotar', minLevel: 'A2', topics: ['home', 'travel'], separable: true },
  { phrase: 'nod off', translationPt: 'cochilar', minLevel: 'B1', topics: ['routine'] },
  { phrase: 'doze off', translationPt: 'cochilar', minLevel: 'B1', topics: ['routine'] },
  { phrase: 'jot down', translationPt: 'anotar rapidinho', minLevel: 'B1', topics: ['work', 'study'], separable: true },
  { phrase: 'cross out', translationPt: 'riscar', minLevel: 'A2', topics: ['study'], separable: true },
  { phrase: 'come along', translationPt: 'vir junto', minLevel: 'A2', topics: ['social', 'travel'] },
  { phrase: 'tag along', translationPt: 'ir junto (de carona)', minLevel: 'B1', topics: ['social'] },
  { phrase: 'pass by', translationPt: 'passar (por perto)', minLevel: 'A2', topics: ['city'] },
  { phrase: 'cheer on', translationPt: 'torcer por', minLevel: 'B1', topics: ['social'], separable: true },
  { phrase: 'look over', translationPt: 'dar uma olhada, revisar', minLevel: 'B1', topics: ['work', 'study'], separable: true },
  { phrase: 'try out', translationPt: 'testar, experimentar', minLevel: 'A2', topics: ['shopping', 'phone'], separable: true },
  { phrase: 'hand over', translationPt: 'entregar, passar (para alguém)', minLevel: 'B1', topics: ['general'], separable: true },
] as const;

/** Theme keywords (PT-BR theme / focus / title) → topics. */
const TOPIC_HINTS: ReadonlyArray<[RegExp, PhrasalTopic[]]> = [
  [/rotina|manh[ãa]|acordar|que horas|hor[áa]rio/, ['routine']],
  [/casa|apartamento|mudan[çc]a|moradia|aluguel|vizinh|m[óo]veis|c[ôo]modos/, ['home']],
  [/aeroporto|viagem|viagens|hotel|check-in|esta[çc][ãa]o|trem|transporte|chegada/, ['travel']],
  [/cidade|dire[çc]|centro|bairro|rua/, ['city']],
  [/compra|loja|supermercado|feira|roupa|consum|reclama|presente/, ['shopping']],
  [/caf[ée] da manh[ãa]|restaurante|comida|card[áa]pio|jantar|bebida/, ['food']],
  [/telefone|mensage|celular|tecnologia|redes sociais|internet|\bapp/, ['phone']],
  [/trabalho|profiss|escrit[óo]rio|emprego|entrevista|carreira|corporativ|negocia|neg[óo]cio|reuni|profissional/, ['work']],
  [/sa[úu]de|m[ée]dico|farm[áa]cia|corpo|bem-estar|sintoma/, ['health']],
  [/festa|convite|fim de semana|tempo livre|lazer|planos|amig|fam[íi]lia|rela[çc]/, ['social']],
  [/sentiment|emo[çc]|arrepend|psicolog|humor/, ['feelings']],
  [/banco|correios|economia|finan|pre[çc]o|dinheiro|mercado de trabalho/, ['money']],
  [/educa[çc][ãa]o|escola|estud|inf[âa]ncia|literatura|leitura/, ['study']],
  [/imprevist|problema|aconteceu|hist[óo]ria|emerg/, ['problems']],
  [/debate|opini|argument|sociedade|pol[íi]tica|ci[êe]ncia|m[íi]dia|not[íi]cia|imprensa|filosofia|[ée]tica|ret[óo]rica|meta|plano/, ['ideas']],
];

function topicsFor(blob: string): PhrasalTopic[] {
  const hay = blob.toLowerCase();
  const out: PhrasalTopic[] = [];
  for (const [re, topics] of TOPIC_HINTS) {
    if (re.test(hay)) out.push(...topics);
  }
  return [...new Set(out)];
}

/** The lesson itself is about phrasal verbs: its own focus already covers them. */
export function lessonTeachesPhrasalVerbs(grammarFocus?: string, uiTitle?: string): boolean {
  return /phrasal/i.test(`${grammarFocus ?? ''} ${uiTitle ?? ''}`);
}

/** Tags where the dialogue's job is the conversation itself: room for two phrasal verbs. */
const CONVERSATIONAL_TAGS: ReadonlySet<LessonTag> = new Set(['DIAL', 'VOC', 'EXPR', 'MISS', 'CULT']);

/** How many phrasal verbs the dialogue should use: grammar lessons keep the spotlight on the form. */
export function phrasalVerbTarget(tag: LessonTag, level: ProficiencyLevel): 1 | 2 {
  if (level === 'A1') return 1;
  return CONVERSATIONAL_TAGS.has(tag) ? 2 : 1;
}

/**
 * Lesson-stable suggestions: phrasal verbs of the scene's topic first, at the learner's level
 * (B1+ leans on the ones that are new for that level), rotated so lessons do not all get "pick up".
 */
export function pickPhrasalVerbsForLesson(params: {
  language: SupportedLanguage;
  level: ProficiencyLevel;
  tag: LessonTag;
  theme?: string;
  grammarFocus?: string;
  uiTitle?: string;
  limit?: number;
  salt?: string;
}): PhrasalVerb[] {
  if (params.language !== 'en') return [];
  const limit = params.limit ?? 5;
  const rank = LEVEL_RANK[params.level];
  const topics = new Set(topicsFor(`${params.theme ?? ''} ${params.grammarFocus ?? ''} ${params.uiTitle ?? ''}`));
  const seed = hashSeed(
    [params.level, params.tag, params.theme ?? '', params.grammarFocus ?? '', params.uiTitle ?? '', params.salt ?? ''].join('|'),
  );
  const pool = seededShuffle(
    ENGLISH_PHRASAL_VERBS.filter((p) => LEVEL_RANK[p.minLevel] <= rank),
    seed,
  );
  const score = (p: PhrasalVerb) => {
    const topicHit = p.topics.some((t) => topics.has(t)) ? 10 : p.topics.includes('general') ? 2 : 0;
    // Above A2, favor what is new for the level over the A1 basics the learner already knows.
    const fresh = rank >= 2 && LEVEL_RANK[p.minLevel] >= rank - 1 ? 4 : 0;
    return topicHit + fresh;
  };
  // Stable sort keeps the seeded order inside each score band.
  return [...pool].sort((a, b) => score(b) - score(a)).slice(0, limit);
}

function formatPick(p: PhrasalVerb): string {
  const sep = p.separable ? ` — separable: "${separableExample(p.phrase)}"` : '';
  return `- "${p.phrase}" (${p.translationPt})${sep}`;
}

/** "pick up" → "pick it up": a pronoun object goes between verb and particle. */
function separableExample(phrase: string): string {
  const [verb, ...particles] = phrase.split(' ');
  return `${verb} it ${particles.join(' ')}`;
}

/** Hook (dialogue) prompt block. Empty for French and for lessons whose focus is phrasal verbs. */
export function buildPhrasalVerbHookGuidance(params: {
  language: SupportedLanguage;
  level: ProficiencyLevel;
  tag: LessonTag;
  theme?: string;
  grammarFocus?: string;
  uiTitle?: string;
}): string {
  if (params.language !== 'en' || lessonTeachesPhrasalVerbs(params.grammarFocus, params.uiTitle)) return '';
  const picks = pickPhrasalVerbsForLesson({ ...params, limit: 5, salt: 'hook' });
  if (picks.length === 0) return '';
  const target = phrasalVerbTarget(params.tag, params.level);
  const howMany = target === 1 ? 'exactly 1 phrasal verb' : '1–2 phrasal verbs';

  return `
⚠️ PHRASAL VERBS (inglês falado de verdade) ⚠️
Native speakers use phrasal verbs all the time; the learner must hear them in every lesson.
Suggestions for THIS scene (rotated — pick what fits, or another equally common one that fits better):
${picks.map(formatPick).join('\n')}
- Use ${howMany} in the dialogue, where an American would actually say it (prefer "find out" over "discover", "put off" over "postpone", "get on" over "board").
- Keep it simple for ${params.level}: a common meaning, in a tense this level already handles. It supports the scene — never crowd out the lesson focus.
- Add each phrasal verb you used to newChunks: base form ("pick up", not "picked it up"), natural PT-BR translation, entryType "phrasal_verb".
`;
}

/** Practice prompt block: drill a phrasal verb the dialogue actually used. */
export function buildPhrasalVerbExerciseGuidance(params: {
  language: SupportedLanguage;
  tag: LessonTag;
  grammarFocus?: string;
  uiTitle?: string;
  dialogue?: string;
}): string {
  if (params.language !== 'en') return '';
  if (lessonTeachesPhrasalVerbs(params.grammarFocus, params.uiTitle)) return '';
  if (!CONVERSATIONAL_TAGS.has(params.tag)) return '';
  const hits = findPhrasalVerbsInText(params.dialogue ?? '');
  if (hits.length === 0) return '';
  const list = hits.slice(0, 2).map((p) => `"${p.phrase}" (${p.translationPt})`).join(', ');

  return `
⚠️ PHRASAL VERB DO DIÁLOGO ⚠️
The dialogue used: ${list}.
- Exactly 1 of the exercises should practise one of them in context: its meaning in the scene, or the missing particle ("Can you pick me ___ at six?" → up). The particle is what Brazilians drop or swap.
- Distractors: other real particles (up / out / off / on / in) or the literal Latin-root verb — only one option may be correct.
- Feedback: 1 line in PT-BR on what it means here.
`;
}

// ── Detection ───────────────────────────────────────────────────────────

const IRREGULAR: Record<string, string[]> = {
  get: ['gets', 'getting', 'got', 'gotten'],
  wake: ['wakes', 'waking', 'woke', 'woken'],
  sit: ['sits', 'sitting', 'sat'],
  stand: ['stands', 'standing', 'stood'],
  come: ['comes', 'coming', 'came'],
  go: ['goes', 'going', 'went', 'gone'],
  put: ['puts', 'putting'],
  take: ['takes', 'taking', 'took', 'taken'],
  give: ['gives', 'giving', 'gave', 'given'],
  run: ['runs', 'running', 'ran'],
  break: ['breaks', 'breaking', 'broke', 'broken'],
  find: ['finds', 'finding', 'found'],
  hang: ['hangs', 'hanging', 'hung'],
  grow: ['grows', 'growing', 'grew', 'grown'],
  lie: ['lies', 'lying', 'lay', 'lain'],
  throw: ['throws', 'throwing', 'threw', 'thrown'],
  pay: ['pays', 'paying', 'paid'],
  set: ['sets', 'setting'],
  make: ['makes', 'making', 'made'],
  cut: ['cuts', 'cutting'],
  hold: ['holds', 'holding', 'held'],
  let: ['lets', 'letting'],
  fall: ['falls', 'falling', 'fell', 'fallen'],
  write: ['writes', 'writing', 'wrote', 'written'],
  eat: ['eats', 'eating', 'ate', 'eaten'],
  bring: ['brings', 'bringing', 'brought'],
  deal: ['deals', 'dealing', 'dealt'],
  lay: ['lays', 'laying', 'laid'],
  wind: ['winds', 'winding', 'wound'],
  live: ['lives', 'living', 'lived'],
  shop: ['shops', 'shopping', 'shopped'],
  drop: ['drops', 'dropping', 'dropped'],
  log: ['logs', 'logging', 'logged'],
  plug: ['plugs', 'plugging', 'plugged'],
  rip: ['rips', 'ripping', 'ripped'],
  sign: ['signs', 'signing', 'signed'],
  save: ['saves', 'saving', 'saved'],
  move: ['moves', 'moving', 'moved'],
  rule: ['rules', 'ruling', 'ruled'],
  wait: ['waits', 'waiting', 'waited'],
  carry: ['carries', 'carrying', 'carried'],
  apply: ['applies', 'applying', 'applied'],
  hurry: ['hurries', 'hurrying', 'hurried'],
  try: ['tries', 'trying', 'tried'],
  iron: ['irons', 'ironing', 'ironed'],
  play: ['plays', 'playing', 'played'],
  boil: ['boils', 'boiling', 'boiled'],
  keep: ['keeps', 'keeping', 'kept'],
  sleep: ['sleeps', 'sleeping', 'slept'],
  speak: ['speaks', 'speaking', 'spoke', 'spoken'],
  sell: ['sells', 'selling', 'sold'],
  shut: ['shuts', 'shutting'],
  think: ['thinks', 'thinking', 'thought'],
  show: ['shows', 'showing', 'showed', 'shown'],
  catch: ['catches', 'catching', 'caught'],
  feel: ['feels', 'feeling', 'felt'],
  stick: ['sticks', 'sticking', 'stuck'],
  speed: ['speeds', 'speeding', 'sped', 'speeded'],
  burn: ['burns', 'burning', 'burned', 'burnt'],
  wear: ['wears', 'wearing', 'wore', 'worn'],
  fit: ['fits', 'fitting', 'fitted'],
  split: ['splits', 'splitting'],
};

/** Short verbs that double the last consonant: chop → chopping, chopped. */
const DOUBLES = new Set(['chop', 'top', 'wrap', 'trip', 'step', 'zip', 'nod', 'jot', 'tag', 'stop', 'plan', 'chat']);

function verbForms(verb: string): string[] {
  if (IRREGULAR[verb]) return [verb, ...IRREGULAR[verb]];
  if (DOUBLES.has(verb)) {
    const last = verb.slice(-1);
    return [verb, `${verb}s`, `${verb}${last}ing`, `${verb}${last}ed`];
  }
  if (/[^aeiou]y$/.test(verb)) {
    const stem = verb.slice(0, -1);
    return [verb, `${stem}ies`, `${verb}ing`, `${stem}ied`];
  }
  const base = verb.endsWith('e') ? verb.slice(0, -1) : verb;
  const s = /(sh|ch|s|x|z)$/.test(verb) ? `${verb}es` : `${verb}s`;
  return [verb, s, `${base}ing`, `${base}ed`];
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const MATCHERS: ReadonlyArray<{ verb: PhrasalVerb; re: RegExp }> = ENGLISH_PHRASAL_VERBS.filter((p) => !p.noDetect).map((p) => {
  const [verb, ...particles] = p.phrase.split(' ');
  const forms = verbForms(verb).map(escapeRe).join('|');
  const tail = particles.map(escapeRe).join('\\s+');
  // Separable: an object pronoun may sit between verb and particle ("pick it up", "drop me off").
  // A full noun phrase is not matched: "put the box on the table" is not "put on".
  const gap = p.separable ? '(?:\\s+(?:it|them|me|you|him|her|us|this|that))?' : '';
  return { verb: p, re: new RegExp(`\\b(?:${forms})${gap}\\s+${tail}\\b`, 'i') };
});

/** Bank phrasal verbs that appear in a dialogue (any tense, separated or not). */
export function findPhrasalVerbsInText(text: string): PhrasalVerb[] {
  if (!text.trim()) return [];
  const hay = text.replace(/[‘’]/g, "'");
  // Longest first, so "run out of" wins over a shorter overlapping entry.
  const ordered = [...MATCHERS].sort((a, b) => b.verb.phrase.length - a.verb.phrase.length);
  const hits: PhrasalVerb[] = [];
  for (const { verb, re } of ordered) {
    if (re.test(hay)) hits.push(verb);
  }
  return hits;
}

type ChunkCarrier = {
  dialogue: string;
  newChunks?: HookResult['newChunks'];
};

/**
 * English only: phrasal verbs the dialogue used land in newChunks (entryType "phrasal_verb")
 * so they reach vocabulary review. Chunks the model already returned are retyped.
 */
export function enrichHookWithPhrasalVerbChunks<T extends ChunkCarrier>(hook: T, language: SupportedLanguage): T {
  if (language !== 'en') return hook;
  const hits = findPhrasalVerbsInText(hook.dialogue);
  if (hits.length === 0) return hook;

  const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');
  const hitKeys = new Set(hits.map((h) => norm(h.phrase)));
  const existing = (hook.newChunks ?? []).map((c) =>
    hitKeys.has(norm(c.phrase)) ? { ...c, entryType: 'phrasal_verb' as const } : c,
  );
  const existingKeys = new Set(existing.map((c) => norm(c.phrase)));
  const additions = hits
    .filter((h) => !existingKeys.has(norm(h.phrase)))
    .slice(0, 2)
    .map((h) => ({ phrase: h.phrase, translation: h.translationPt, entryType: 'phrasal_verb' as const }));

  // Phrasal verbs go first so the 4-chunk cap never drops them.
  const merged = [...additions, ...existing].slice(0, 4);
  return { ...hook, newChunks: merged };
}
