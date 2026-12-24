'use client';

import { useEffect, useRef, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { SegmentedControl } from '@/features/roleplay-chat/components/SegmentedControl';
import {
  CORRECTION_HINT,
  CORRECTION_OPTIONS,
  INTENSITY_HINT,
  INTENSITY_OPTIONS,
  labelFor,
} from '@/features/roleplay-chat/scenarioText';
import type { CorrectionMode, RoleplayIntensity } from '@/features/roleplay-chat/types';

type PracticeSettingsProps = {
  correctionMode: CorrectionMode;
  intensity: RoleplayIntensity;
  onCorrectionMode: (mode: CorrectionMode) => void;
  onIntensity: (intensity: RoleplayIntensity) => void;
};

/** When corrections show up and how demanding the character is. */
export function PracticeSettings({ correctionMode, intensity, onCorrectionMode, onIntensity }: PracticeSettingsProps) {
  return (
    <>
      <SegmentedControl
        label="Correções"
        hint={CORRECTION_HINT[correctionMode]}
        options={CORRECTION_OPTIONS}
        value={correctionMode}
        onChange={onCorrectionMode}
      />
      <SegmentedControl
        label="Ritmo do personagem"
        hint={INTENSITY_HINT[intensity]}
        options={INTENSITY_OPTIONS}
        value={intensity}
        onChange={onIntensity}
      />
    </>
  );
}

/** Phones: the same settings behind one button that shows the current choice. */
export function PracticeSettingsMenu(props: PracticeSettingsProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="rp-settings-menu">
      <button
        ref={buttonRef}
        type="button"
        className="pc-btn rp-settings-btn"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((o) => !o)}
      >
        <SlidersHorizontal size={17} strokeWidth={2.4} aria-hidden="true" />
        <span className="pc-main">Ritmo {labelFor(INTENSITY_OPTIONS, props.intensity).toLowerCase()}</span>
      </button>
      {open && (
        <div role="dialog" aria-label="Como você quer praticar" className="pc-menu rp-settings-pop">
          <PracticeSettings {...props} />
        </div>
      )}
    </div>
  );
}
