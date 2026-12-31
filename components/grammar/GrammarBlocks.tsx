import { Check, X } from 'lucide-react';
import { Tuca } from '@/components/mascot/Tuca';
import { spokenFrench } from '@/lib/grammarGuide/text';
import type { GrammarBlock } from '@/lib/grammarGuide/schema';
import { FrenchText, GrammarText } from './GrammarText';
import { SpeakButton } from './SpeakButton';

/** "{le lit}, {le sac}" in a cell: one word per line. */
const LIST_COMMA = /,\s+(?=[{*]|\d+ \{)/;

/** One line of a cell. "{le lit} (a cama)" shows its translation smaller, under the French. */
function CellLine({ children }: { children: string }) {
  const [, french, translation] = /^([^(]*\}[^(]*?)\s\(([^)]+)\)$/.exec(children) ?? [];
  return (
    <div className="gr-cell">
      <GrammarText>{french ?? children}</GrammarText>
      {translation && <span className="gr-gloss">{translation}</span>}
    </div>
  );
}

type BlockProps = {
  block: GrammarBlock;
  onSpeak: (text: string) => void;
};

/** One piece of a section. Every French sentence can be heard. */
export function GrammarBlockView({ block, onSpeak }: BlockProps) {
  switch (block.type) {
    case 'text':
      return (
        <p className="gr-text">
          <GrammarText>{block.text}</GrammarText>
        </p>
      );
    case 'heading':
      return (
        <h4 className="gr-case">
          <GrammarText>{block.text}</GrammarText>
        </h4>
      );
    case 'list':
      return (
        <ul className="gr-list">
          {block.items.map((item) => (
            <li key={item}>
              <GrammarText>{item}</GrammarText>
            </li>
          ))}
        </ul>
      );
    case 'tip':
      return (
        <div className="gr-tip">
          <Tuca variant="cabeca" size={56} expression="piscadinha" motion="nenhum" className="shrink-0" />
          <p>
            <GrammarText>{block.text}</GrammarText>
          </p>
        </div>
      );
    case 'versus':
      return (
        <div className="gr-versus">
          {block.sides.map((side) => (
            <div key={side.fr}>
              <p className="gr-versus-head">{side.head}</p>
              <div className="flex items-start justify-between gap-2">
                <p className="gr-sentence">
                  <FrenchText>{side.fr}</FrenchText>
                </p>
                <SpeakButton text={spokenFrench(side.fr)} onSpeak={onSpeak} />
              </div>
              <p className="gr-pt">{side.pt}</p>
              <p className="gr-why">
                <GrammarText>{side.why}</GrammarText>
              </p>
            </div>
          ))}
        </div>
      );
    case 'table': {
      const audible = block.rows.some((row) => row.say);
      return (
        <div className="gr-table">
          <table>
            <thead>
              <tr>
                {block.columns.map((column, i) => (
                  <th key={i} scope="col">
                    {column}
                  </th>
                ))}
                {audible && (
                  <th>
                    <span className="sr-only">Ouvir</span>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row) => (
                <tr key={row.cells.join('|')}>
                  {row.cells.map((cell, i) => (
                    <td key={i}>
                      {cell.split(LIST_COMMA).map((line) => (
                        <CellLine key={line}>{line}</CellLine>
                      ))}
                    </td>
                  ))}
                  {audible && (
                    <td className="gr-table-audio">
                      {row.say && <SpeakButton text={row.say} onSpeak={onSpeak} />}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    case 'examples':
      return (
        <ul className="gr-examples">
          {block.items.map((item) => (
            <li key={item.fr}>
              <div className="min-w-0 flex-1">
                <p className="gr-sentence">
                  <FrenchText>{item.fr}</FrenchText>
                </p>
                <p className="gr-pt">{item.pt}</p>
                {item.note && (
                  <p className="gr-why">
                    <GrammarText>{item.note}</GrammarText>
                  </p>
                )}
              </div>
              <SpeakButton text={spokenFrench(item.fr)} onSpeak={onSpeak} />
            </li>
          ))}
        </ul>
      );
    case 'mistakes':
      return (
        <ul className="gr-mistakes">
          {block.items.map((item) => (
            <li key={item.wrong}>
              <p className="gr-pt">{item.pt}</p>
              <p className="gr-wrong">
                <X size={18} strokeWidth={3} aria-label="Errado:" />
                <s lang="fr">{item.wrong}</s>
              </p>
              <div className="flex items-center justify-between gap-2">
                <p className="gr-right">
                  <Check size={18} strokeWidth={3} aria-label="Certo:" />
                  <span lang="fr">{item.right}</span>
                </p>
                <SpeakButton text={item.right} onSpeak={onSpeak} />
              </div>
              <p className="gr-why">
                <GrammarText>{item.why}</GrammarText>
              </p>
            </li>
          ))}
        </ul>
      );
  }
}
