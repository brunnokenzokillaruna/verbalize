'use client';

import { SCENARIO_LIST_LABEL, scenarioStatusText } from '@/features/roleplay-chat/scenarioText';
import { scenarioObjectSrc } from '@/features/roleplay-chat/sceneArt';
import type {
  PresetScenarioId,
  RoleplayScenario,
  RoleplayScenarioId,
} from '@/features/roleplay-chat/types';

type ScenePickerProps = {
  /** Scene of the learner's current theme, when it fits the level. */
  themeScene: RoleplayScenario | null;
  presets: RoleplayScenario[];
  selected: RoleplayScenario | null;
  learnerTheme: number | null;
  onSelectTheme: () => void;
  onSelectPreset: (id: PresetScenarioId) => void;
  onCreateCustom: () => void;
};

/** Every conversation of the level at once, each one a painted object. */
export function ScenePicker({
  themeScene,
  presets,
  selected,
  learnerTheme,
  onSelectTheme,
  onSelectPreset,
  onCreateCustom,
}: ScenePickerProps) {
  const custom = selected?.id === 'custom' ? selected : null;
  return (
    <div className="rp-grid" role="group" aria-label={SCENARIO_LIST_LABEL} data-count={presets.length + (themeScene ? 2 : 1)}>
      {themeScene && (
        <SceneTile
          id="theme"
          title={themeScene.titlePt.replace(/^Tema \d+: /, '')}
          shortTitle="Seu tema"
          note="Do seu tema atual, só com o que você já estudou"
          active={selected?.id === 'theme'}
          onClick={onSelectTheme}
          wide
        />
      )}
      {presets.map((scenario) => (
        <SceneTile
          key={scenario.id}
          id={scenario.id}
          title={scenario.titlePt}
          note={scenarioStatusText(scenario, learnerTheme) ?? scenario.descriptionPt}
          active={selected?.id === scenario.id}
          onClick={() => onSelectPreset(scenario.id as PresetScenarioId)}
        />
      ))}
      <SceneTile
        id="custom"
        title={custom?.titlePt ?? 'Criar a minha'}
        note={custom ? 'Sua cena. Toque para refazer' : 'Você descreve a situação'}
        active={!!custom}
        onClick={onCreateCustom}
      />
    </div>
  );
}

function SceneTile({
  id,
  title,
  shortTitle,
  note,
  active,
  wide = false,
  onClick,
}: {
  id: RoleplayScenarioId;
  title: string;
  /** Used where the tiles are small. */
  shortTitle?: string;
  note: string;
  active: boolean;
  wide?: boolean;
  onClick: () => void;
}) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick} className={`rp-tile ${wide ? 'is-wide' : ''}`}>
      <span className="rp-object">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={scenarioObjectSrc(id)} alt="" draggable={false} />
      </span>
      <span className="rp-tile-text">
        {shortTitle && <span className="rp-tile-title rp-only-small">{shortTitle}</span>}
        <span className={`rp-tile-title ${shortTitle ? 'rp-only-large' : ''}`}>{title}</span>
        <span className="rp-tile-note">{note}</span>
      </span>
    </button>
  );
}
