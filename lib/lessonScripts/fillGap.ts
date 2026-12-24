/** The sentence with the gap filled: "de l'" joins the next word, without a space. */
export function fillGap(sentence: string, word: string): string {
  return word.endsWith("'") ? sentence.replace('___ ', word) : sentence.replace('___', word);
}
