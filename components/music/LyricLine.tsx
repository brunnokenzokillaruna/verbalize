import { songWords, type SongLine } from '@/lib/songs/schema';
import { MUSIC_INK } from './theme';

/** One verse, with the words already sung in ink. `hidden` words keep their place as a blank. */
export function LyricLine({
  line,
  language,
  time,
  hidden,
}: {
  line: Pick<SongLine, 'text' | 'times'>;
  language: string;
  /** Song time while this verse is being sung, or null. */
  time: number | null;
  hidden?: (word: string, index: number) => boolean;
}) {
  return (
    <span lang={language}>
      {songWords(line.text).map((raw, i) => {
        // Keeps French "!" and "?" on the same row as their word.
        const word = raw.replace(/\s/g, '\u00a0');
        const sung = time !== null && time >= line.times[i][0];
        return (
          <span key={i}>
            {i > 0 && ' '}
            {hidden?.(word, i) ? (
              <span
                className="border-border-strong inline-block border-b-2 leading-none"
                style={sung ? { borderColor: MUSIC_INK } : undefined}
              >
                <span aria-hidden className="invisible">
                  {word}
                </span>
                <span className="sr-only">palavra escondida</span>
              </span>
            ) : (
              <span
                className="transition-colors duration-100"
                style={sung ? { color: MUSIC_INK } : undefined}
              >
                {word}
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}
