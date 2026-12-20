import type { ExerciseTypeId } from './constants';

export function buildTypeDescriptions(langLabel: string): Record<ExerciseTypeId, string> {
  return {
    'context-choice': `type "context-choice":
   - Write an ORIGINAL sentence with a blank (___) for a key vocabulary word or grammar item.
   - "blankWord" is the correct answer. "options" has 4 items: the correct word, ONE Brazilian calque (the word a Portuguese speaker would wrongly use), and 2 other plausible same-category distractors. Do NOT use unrelated words.
   - "translation" in PT-BR.
   - French directional verbs: PT "trazer" → apporter (coisa) / amener (pessoa); PT "levar" → emporter (coisa) / emmener (pessoa). blankWord MUST match the PT cue. NEVER use apporter/emporter for a person.`,
    'error-correction': `type "error-correction":
   - Write an ORIGINAL sentence with ONE deliberate error.
   - "sentence_with_error", "error_word", "correct_word", "corrected_sentence", "translation" (PT-BR: translation of corrected_sentence), "explanation" (PT-BR).
   - "corrected_sentence" is ALWAYS required: the full sentence after fixing the error.
   - "answer_mode": "replace" when the student only types the replacement word/phrase; "rewrite" when they must type the full corrected sentence (use for deletions, multi-word fixes, or redundant repetition like pronoun + noun).
   - When the fix is to REMOVE a word (e.g. redundant "du pain" after "en"), set answer_mode to "rewrite", correct_word to the removed span, and corrected_sentence to the full fixed sentence. NEVER leave correct_word empty and NEVER ask the student to leave the answer blank.
   - When the fix is to REPLACE one word, set answer_mode to "replace", correct_word to the replacement, and corrected_sentence to the full fixed sentence.
   - FORBIDDEN for error-correction (use sentence-builder, grammar-trap, bridge-choice, or context-choice instead): errors that require MOVING words to a new position — e.g. COI/COD clitic placement ("je parle à lui" → "je lui parle"), negation word order ("je parle pas" → "je ne parle pas"), adverb repositioning. Highlighting error_word misleads the student when the fix is reordering, not substitution.
   - CRITICAL: "error_word" must appear EXACTLY ONCE in "sentence_with_error". If the natural context repeats the phrase (e.g. question + answer both with "du pain"), isolate ONLY the clause with the error — e.g. use "Oui, j'en ai du pain." instead of "Tu as du pain ? Oui, j'en ai du pain."
   - If error_word truly cannot be unique, set "error_span_start" to the 0-based character index where the erroneous occurrence begins.
   - "acceptable_answers" is an array of other valid corrected sentences or replacement words, or empty.`,
    'reverse-translation': `type "reverse-translation":
   - "portuguese_sentence" (PT-BR) → "target_translation" (${langLabel}).
   - portuguese_sentence MUST be a concrete PT-BR sentence the learner translates — NEVER a vague prompt ("Diga algo sobre…"), NEVER curriculum labels ("Ponte A2 > B1…", "Tema 16: …"), NEVER metalanguage about the lesson stage.
   - portuguese_sentence MUST be entirely Brazilian Portuguese — NEVER mix ${langLabel} lesson words into the PT prompt (express the meaning in Portuguese; the ${langLabel} word belongs only in target_translation / variants).
   - "acceptable_variants" MUST include both a spoken form and a written form when they differ (FR: "j'ai pas" and "je n'ai pas"; "t'as" and "tu as"). Either is correct if the lesson point is present.
   - "hint" (optional grammar tip in PT-BR).
   - PT-BR ADVERB CLARITY: when the target uses an adverb (-ment / vite / -ly), write portuguese_sentence with explicit "-mente" (or "logo"/"depressa") — NOT colloquial "rápido/direto/forte" after a noun (e.g. avoid "organizar o mercado rápido"; prefer "organizar o mercado rapidamente").
   - If target_translation uses a French adverb like "rapidement", include "vite" (or equivalent) in acceptable_variants.
   - Optional chain fields: "linkedExerciseId" (e.g. "chain-1") and "chainAnchorPhrase" (${langLabel} phrase shared with a paired listening-comprehension exercise).`,
    'word-bank-translation': `type "word-bank-translation":
   - "portuguese_sentence" (PT-BR sentence to translate) — concrete sentence only; NEVER "Diga algo sobre…" or curriculum labels ("Ponte…", "Tema N:…").
   - "correctOrder" (array of ${langLabel} words in correct order).
   - "words" MUST contain every correctOrder word PLUS 1 or 2 extra plausible words that do NOT belong in the sentence.
   - "acceptable_variants" (0-2 alternative word orders as arrays, without the extra words).
   - "hint" (optional PT-BR grammar tip).`,
    'bridge-choice': `type "bridge-choice":
   - MCQ testing Brazilian Portuguese interference on the lesson grammar focus.
   - "scenario" (PT-BR, 1-2 sentences of context).
   - "question" (PT-BR).
   - "options" (3-4 complete sentences or phrases in ${langLabel}).
   - "correctIndex" (0-based).
   - "explanation" (PT-BR). NEVER use "primeira opção", "segunda opção", etc. — quote key phrases or describe errors by content, because options are shuffled on screen.
   - "trapRule" (optional PT-BR, 1 sentence about the interference pattern).`,
    'listen-and-select': `type "listen-and-select":
   - "audioText" (${langLabel} sentence to be played via TTS).
   - "options" (4 written transcriptions — 1 correct, 3 near misses: a minimal pair, a liaison/elision mis-hearing, or one wrong function word). Not a random different sentence.
   - "correctIndex" (0-based).
   - "translation" (PT-BR hint).`,
    'listening-comprehension': `type "listening-comprehension":
   - "dialogueAudio" (3-5 line ORIGINAL ${langLabel} dialogue using Speaker: line format — related to lesson theme, NOT copied from the lesson dialogue).
   - "questionPt" (comprehension question in PT-BR about dialogue meaning, intent, or key detail).
   - "options" (3 answer choices in PT-BR — 1 correct, 2 plausible distractors).
   - "correctIndex" (0-based).
   - "explanationPt" (short PT-BR explanation after answering).
   - Optional chain fields: "linkedExerciseId" (e.g. "chain-1") and "chainAnchorPhrase" (one key ${langLabel} phrase from dialogueAudio for a paired production exercise).
   - The student listens WITHOUT seeing the dialogue text — test comprehension, not transcription.
   - CRITICAL COHERENCE: options[correctIndex] MUST express the SAME intent as dialogueAudio and explanationPt. If the dialogue says "pour manger" / "to eat", the correct PT-BR answer must say "comer" (or equivalent), NEVER "descansar". Self-check: read explanationPt aloud — it must justify the marked correct option, not a different option.
   - PT-BR ONLY in questionPt, options, and explanationPt (outside quotes): NEVER use ${langLabel} lesson words — always the Portuguese meaning (e.g. "torre de igreja", NOT "clocher"; "gramado", NOT "gazon"). ${langLabel} may appear ONLY inside quotes when citing a dialogue line verbatim.`,
    'audio-dictation': `type "audio-dictation":
   - Short ORIGINAL sentence. "text" (${langLabel}), "translation" (PT-BR).`,
    'speak-repeat': `type "speak-repeat":
   - Short ORIGINAL sentence. "text" (${langLabel}), "translation" (PT-BR).`,
    'sentence-builder': `type "sentence-builder":
   - Short ORIGINAL sentence (3-8 words). The learner HEARS the sentence (TTS of correctOrder) and rebuilds it from tiles; the PT-BR translation is hidden unless they ask for it.
   - "correctOrder" (array of words in the correct order).
   - "words" MUST contain every correctOrder word PLUS 1 or 2 extra plausible words that do NOT belong.
   - "translation" (PT-BR).
   - "explanation" (PT-BR): 1-2 short sentences explaining the word order — especially adverb placement vs Portuguese when relevant.`,
    'social-roleplay': `type "social-roleplay":
   - "context" (PT-BR) describing the situation — state who the learner is (cliente, garçom, etc.).
   - "promptLine" (${langLabel}) what the NPC says.
   - "options" (3 responses in target language). The correct option must use the target expression naturally. The other 2 options MUST be highly plausible, grammatically correct responses in target language that are contextually inappropriate or slightly incorrect (e.g. wrong pronoun, incorrect politeness level, or a subtle mismatch in context). DO NOT generate silly, obviously wrong, or unrelated distractors. The options should make the student think.
   - "correctIndex" (0-2), "explanation" (PT-BR). In "explanation", NEVER refer to "primeira opção", "segunda opção", etc. — quote key phrases from each response or describe the grammatical difference directly, because options are shuffled on screen.
   - Optional dual-role fields: "learnerRolePt", "interlocutorRolePt", "roleSide" ("visitor" | "professional").`,
    'scrambled-conversation': `type "scrambled-conversation":
   - 3 or 4 spoken dialogue lines. "lines" is the only sensible order. "shuffledLines" is the same lines in another order.
   - Every line starts with a speaker name. Speakers alternate.
   - The learner only chooses the NEXT line, one at a time. The first line is shown already.
   - Order must come from a reaction: a question is answered, a plan is accepted, a short reaction ("Ouais.") belongs in one place.
   - Do NOT build the order out of a "Ça va ?" ritual and a "merci" closer.
   - Do not write two lines that could swap (two thank-yous, two generic agreements).`,
    'interactive-subtitles': `type "interactive-subtitles":
   - The learner HEARS "correctText" first, then sees "errorText" as a subtitle with 1 or 2 wrong words.
   - "wrongWords" are exactly those wrong words, each appearing once.
   - "corrections": one entry per wrong word, { "wrong", "correct", "options": [correct + 2 same-category distractors] }.
   - "translations" (PT-BR) is shown only after the answer. Do not put the answer in the Portuguese gloss.`,
    'grammar-trap': `type "grammar-trap":
   - This exercise tests whether the student can identify the CORRECT sentence among traps.
   - "scenario" (PT-BR, 1-2 sentences): brief context about the Brazilian interference being tested.
   - "question" (PT-BR): e.g. "Qual destas frases esta CORRETA?"
   - "options": array of EXACTLY 4 objects, each with:
     - "sentence" (target language): a complete sentence
     - "translation" (PT-BR): natural translation
     - "isCorrect" (boolean): EXACTLY ONE must be true
   - The 3 incorrect options MUST contain classic errors Brazilians make due to Portuguese interference on the grammar focus of this lesson.
   - The 1 correct option must be perfectly grammatical AND sound spoken (not a textbook closer like "Parfait, merci !").
   - "explanation" (PT-BR): clear explanation of WHY the correct answer is right and why the traps are wrong. NEVER use "primeira opção", "segunda opção", etc. — quote key phrases from each sentence, because options are shuffled on screen.
   - "trapRule" (PT-BR, 1 sentence): the core Brazilian error pattern.`,
    'minimal-pair': `type "minimal-pair":
   - This exercise trains auditory discrimination between similar-sounding words. The learner HEARS "sentenceContext" (not shown on screen) and picks which of the two words was said.
   - "wordA" (target language): first word of the pair (e.g. "poisson").
   - "wordB" (target language): second word, minimal pair (e.g. "poison"). Must differ by only 1-2 sounds.
   - "correctWord": which word fits the sentence context (must equal wordA or wordB).
   - "sentenceContext" (target language): a sentence using the correctWord naturally.
   - "translation" (PT-BR): translation of the sentence.
   - "tip" (PT-BR): a pronunciation tip to help distinguish the two sounds.`,
    'minimal-pair-production': `type "minimal-pair-production":
   - Same data schema as "minimal-pair" (wordA, wordB, correctWord, sentenceContext, translation, tip).
   - The learner will SPEAK the correct word aloud (not multiple choice).
   - Choose pairs where oral production clearly distinguishes the sounds.`,
    'conjugation-speed': `type "conjugation-speed":
   - This exercise tests quick verb conjugation. The server overwrites forms from the conjugation database — prioritize a lesson-relevant verb + tense.
   - "verb" (infinitive in target language — prefer the lesson verb).
   - "pronoun" (subject pronoun, e.g. "je", "il", "nous", "vous").
   - "tense" (PT-BR tense name matching the grammar focus, e.g. "presente", "passe compose", "imperfeito").
   - "correctForm" (may be a placeholder; server replaces from cache).
   - "options" (array of EXACTLY 4 strings; server replaces from cache — placeholders OK).
   - "exampleSentence" (target language, optional theme hint).
   - "translation" (PT-BR of the example).`,
    'listen-and-respond': `type "listen-and-respond":
   - "dialogueAudio" (1–3 lines in ${langLabel}, Speaker: line format): ONLY the interlocutor speaking to the learner (e.g. recruiter, waiter, friend). ONE speaker name for all lines. NEVER include the learner's lines ("Você:", "Client:", etc.). NEVER copy or paraphrase the lesson hook dialogue — invent a NEW short prompt that fits the situation.
   - "promptLine" (${langLabel}): the final interlocutor line the learner must answer (must match the last line of dialogueAudio).
   - "contextPt" (PT-BR): situation setup for the learner (who THEY are + who is speaking to them).
   - "evaluationCriteria" (PT-BR): rubric for acceptable responses (intent, register). FORBIDDEN: requiring extra actions the interlocutor did not ask for.
   - "acceptableThemes" (array of 2-4 PT-BR phrases describing ALTERNATIVE valid response ideas — any one is enough).
   - "exampleResponse" (${langLabel}): one natural example answer (not the only valid answer).
   - Dual-role (when scene supports it): "learnerRolePt", "interlocutorRolePt", "roleSide" ("visitor" | "professional").`,
    'free-roleplay': `type "free-roleplay":
   - "context" (PT-BR): situational setup — explicitly say who the learner is playing.
   - "promptLine" (${langLabel}): what the interlocutor says.
   - "evaluationCriteria" (PT-BR): communicative goal only (react, answer the question, keep the register). FORBIDDEN: requiring extra plot beats, objects, or actions that context + promptLine do not ask for (e.g. do NOT require "limpar o chapéu" if nobody asked the learner to clean anything).
   - "acceptableThemes" (2-4 PT-BR ALTERNATIVE valid reactions — any ONE is enough; not a checklist of required ingredients).
   - "exampleResponse" (${langLabel}): model answer.
   - "explanation" (PT-BR): why the example works pragmatically.
   - Dual-role (when scene supports it): "learnerRolePt", "interlocutorRolePt", "roleSide" ("visitor" | "professional").`,
    'micro-message': `type "micro-message":
   - "context" (PT-BR): chat/email scenario (informal register).
   - "incomingMessage" (${langLabel}): message received.
   - "translation" (PT-BR): hint for incoming message.
   - "evaluationCriteria" (PT-BR): what the reply must include.
   - "exampleResponse" (${langLabel}): natural short reply (1-2 sentences).`,
    paraphrase: `type "paraphrase":
   - "source_sentence" (${langLabel}): original sentence the learner saw.
   - "source_translation" (PT-BR): meaning of the source sentence.
   - "target_paraphrase" (${langLabel}): one valid paraphrase (same meaning, different wording — at least 2 words changed).
   - "acceptable_variants" (2-4 alternative paraphrases with same meaning).
   - "hint" (optional PT-BR tip about synonym or structure change).`,
    'fill-gap-production': `type "fill-gap-production":
   - "sentence" (${langLabel} sentence with exactly one "___" blank for a key word).
   - "blankWord" (correct word to type — NOT multiple choice).
   - "translation" (PT-BR translation of the full sentence). It is SHOWN to the learner before answering as the cue, so it MUST contain the Portuguese equivalent of the missing word.
   - "hint" (PT-BR, REQUIRED): the meaning of the missing word in Portuguese, 1-3 words, e.g. blankWord "siège" → hint "sede"; blankWord "suis arrivé" → hint "cheguei (passé composé)". NEVER the answer itself in ${langLabel}.
   - The learner must be able to find blankWord from the translation + hint alone: only one word fits. If two words fit equally (synonyms), list the other in acceptable_variants.
   - "acceptable_variants" (0-2 acceptable alternate spellings or forms).
   - French directional verbs: PT "trazer" → apporter (coisa) / amener (pessoa); PT "levar" → emporter (coisa) / emmener (pessoa). blankWord MUST match the PT cue (e.g. "Eu vou levar (trazer para lá)…" → blankWord "emporter", NEVER "apporter"; "levar meu primo" → "emmener", NEVER "apporter").`,
    'translation-with-constraint': `type "translation-with-constraint":
   - "portuguese_sentence" (PT-BR sentence to translate) — MUST be entirely Brazilian Portuguese. FORBIDDEN: inserting the target-language required_chunk into this sentence (e.g. NEVER "Eu sei que o preço é uma arnaque total"; write "Eu sei que o preço é um golpe total" / "uma furada total").
   - "required_chunk" (${langLabel}): a word or short phrase FROM THIS LESSON's key vocabulary or dialogue — the learner MUST include it in their translation. This is the ONLY place the chunk appears before the model answer.
   - "target_translation" (${langLabel}): model answer that naturally includes required_chunk.
   - "acceptable_variants" (2-4 valid alternatives that also include required_chunk).
   - "constraint_explanation" (PT-BR): why this chunk is required/natural here (may mention the ${langLabel} word in quotes).`,
    'voicemail-dictation': `type "voicemail-dictation":
   - A spoken voicemail (2-4 sentences in ${langLabel}, 25-60 words).
   - "audioText": the message in spoken register.
   - "contextPt": who left the message. Do NOT list the facts of the message here.
   - "key_points": EXACTLY 3 short PT-BR facts from the message. The learner passes by covering at least 2, in their own words.
   - "expected_summary": one PT-BR summary that covers all 3 points.
   - "acceptable_summaries": 2 other PT-BR summaries that also cover at least 2 points, worded differently.`,
    'inference-tone': `type "inference-tone":
   - Two short utterances in ${langLabel} that differ in TONE/REGISTER (not just vocabulary) — e.g. polite vs impatient, sincere vs sarcastic, formal vs casual.
   - "contextPt" (PT-BR scenario).
   - "questionPt" (PT-BR): which audio matches a target tone? e.g. "Qual fala soa mais impaciente?"
   - "targetTonePt" (PT-BR): the tone tested, e.g. "impaciência".
   - "audioTextA", "audioTextB" (${langLabel}): two DIFFERENT sentences expressing contrasting attitudes in the same situation.
   - "labelA", "labelB" (PT-BR): short tone labels for each audio (for feedback).
   - "correctOption": "A" or "B" — which audio matches questionPt.
   - "explanationPt" (PT-BR): why the correct utterance carries that tone.`,
    'connected-speech': `type "connected-speech":
   - Sentence in ${langLabel} featuring a clear connected-speech phenomenon (French: liaison, elision, enchaînement; English: linking, reduction).
   - "audioText" (${langLabel}): full sentence for TTS (same as expected_transcription in standard orthography).
   - "translation" (PT-BR).
   - "contextPt" (PT-BR): brief scenario.
   - "phenomenonPt" (PT-BR): name the phenomenon, e.g. "Liaison entre 'les' e 'amis'".
   - "segmentedForm" (PT-BR or ${langLabel}): words separated visually, e.g. "les | amis" or "an | apple".
   - "linkedForm" (PT-BR): how it sounds when connected, e.g. "les‿z‿amis" or "a-napple".
   - "expected_transcription" (${langLabel}): standard spelling the learner should write after listening.
   - "acceptable_variants" (1-3 valid spelling variants).
   - "explanationPt" (PT-BR): 1-2 sentences on the pronunciation rule.`,
    'story-continuation': `type "story-continuation":
   - Micro-narrative: learner continues an incomplete story in ${langLabel}.
   - "storyOpening" (2-3 sentences in ${langLabel}) — ends on an open moment (pending action, question, or cliffhanger). NOT a complete story.
   - "storyTranslation" (PT-BR translation of storyOpening).
   - "contextPt" (PT-BR): who, where, when — narrative setup.
   - "promptPt" (PT-BR): task, e.g. "Continue a história com 1-2 frases".
   - "evaluationCriteria" (PT-BR): rubric for coherence, tense consistency, logical next beat.
   - "acceptableThemes" (2-4 PT-BR directions/themes that count as valid continuations).
   - "exampleContinuation" (${langLabel}): 1-2 sentences continuing naturally.
   - "explanationPt" (PT-BR): why the example works (link, tense, narrative logic).
   - Use lesson vocabulary; do NOT copy the lesson dialogue verbatim.`,
    'spot-the-register': `type "spot-the-register":
   - Short dialogue (2-4 lines in ${langLabel}) where ONE line uses the WRONG register for the situation (too formal, too informal, wrong tu/vous, etc.).
   - "context" (PT-BR scenario with social relationship and setting).
   - "dialogueLines" (array of 2-4 ${langLabel} lines in order).
   - "wrongLineIndex" (0-based index of the line with inappropriate register).
   - "registerIssuePt" (PT-BR): what is wrong, e.g. "Informal demais para falar com o gerente".
   - "targetRegisterPt" (PT-BR): expected register, e.g. "Formal e respeitoso (vous)".
   - "evaluationCriteria" (PT-BR): rubric for rewriting with correct register while keeping the same intent.
   - "acceptableThemes" (2-3 PT-BR acceptable directions for the rewrite).
   - "correctedLine" (${langLabel}): the wrong line rewritten with appropriate register (same meaning).
   - "explanationPt" (PT-BR): why the original fails socially and why the correction fits.`,
    'prompted-monologue': `type "prompted-monologue":
   - Short oral production: the learner speaks 2–3 sentences in ${langLabel}, not a long speech.
   - "contextPt" (PT-BR scenario — who/where/why they are speaking).
   - "promptPt" (PT-BR topic question).
   - "speakingGoalPt" (PT-BR): "Duas ou três frases", naming 2 ideas that must appear.
   - "evaluationCriteria" (PT-BR): those 2 ideas, lesson vocabulary, and a complete answer.
   - "acceptableThemes" (2 ideas; covering both is enough).
   - "exampleMonologue" (${langLabel}): 2–3 sentence model answer.
   - "keyPoints" (optional array of 2-3 PT-BR bullet ideas to cover).
   - "explanationPt" (PT-BR): why the model monologue works structurally.`,
  };
}
