import { paintedThemeCss } from '@/components/ui/paintedTheme';

/**
 * The conversation as one spread of the passport. It always has the height of the
 * window: the painting gives up space first, and only the talk itself scrolls.
 * Same breakpoint as the dashboard (container queries at 760px).
 */
export const ROLEPLAY_CSS = `
${paintedThemeCss('.rp-desk')}
.rp-desk { --color-primary: var(--color-oliva-700); --color-primary-dark: var(--color-oliva-900); color: var(--color-text-primary); }
.rp-desk .pp-shell { --color-primary: var(--vz-cover); --color-primary-dark: var(--vz-cover-deep); }
.dark .rp-desk, .dark .rp-desk .pp-shell { --color-primary: var(--color-oliva-300); --color-primary-dark: color-mix(in srgb, var(--color-oliva-300) 70%, var(--color-creme-50)); }

.rp-book { height: calc(100dvh - 100px - env(safe-area-inset-bottom, 0px)); }
.rp-sheet {
  position: relative; display: grid; height: 100%; border-radius: 15px; color: var(--pp-ink);
  background: linear-gradient(180deg, var(--pp-paper), var(--pp-paper-2));
  box-shadow: 0 2px 0 var(--pp-edge), 0 4px 0 var(--pp-paper-2), 0 5px 0 var(--pp-edge);
  grid-template-columns: minmax(0, 1fr);
}
.rp-sheet.is-setup { grid-template-rows: minmax(158px, 1fr) auto auto auto; }
.rp-sheet.is-custom { grid-template-rows: minmax(0, 1fr) auto; }
.rp-sheet.is-talk { grid-template-rows: 13dvh auto minmax(0, 1fr); }

.rp-scene { position: relative; z-index: 6; display: flex; min-height: 0; flex-direction: column; }
.rp-scene-art { flex: 1; min-height: 0; }
.rp-scene-art .pp-scene { height: 100%; min-height: 0; }
.rp-scene-art { animation: rp-art-in 320ms cubic-bezier(0.23, 1, 0.32, 1) both; }
@keyframes rp-art-in { from { opacity: 0.35; } }
.rp-scene .pp-tuca .tuca { height: clamp(78px, 14.5dvh, 142px); }
.rp-scene .pp-bubble { margin-bottom: clamp(8px, 3dvh, 34px); max-width: 220px; }
.is-talk .rp-scene .pp-tuca .tuca { height: 11dvh; }
.is-talk .rp-scene .pp-bubble { display: none; }

.rp-mission { padding: 2px 16px 0; animation: pp-text-in 220ms cubic-bezier(0.23, 1, 0.32, 1) both; }
.rp-title { font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 22px; font-weight: 700; line-height: 1.12; letter-spacing: -0.01em; text-wrap: balance; }
.rp-roles, .rp-objective { margin-top: 3px; font-size: 14.5px; line-height: 1.35; color: var(--pp-ink-soft); text-wrap: pretty; }
.rp-roles b { font-weight: 700; color: var(--pp-ink); }
.rp-goals { display: flex; flex-direction: column; gap: 4px; margin-top: 8px; }
.rp-goals li { display: flex; align-items: flex-start; gap: 9px; font-size: 14.5px; font-weight: 600; line-height: 1.35; }
.rp-goal-no { display: grid; place-items: center; width: 20px; height: 20px; flex-shrink: 0; border-radius: 9999px; background: var(--pp-tint); font-size: 12.5px; font-weight: 700; }
.rp-goals .is-done .rp-goal-no { background: var(--color-success); color: var(--color-on-accent); }

.rp-picker { padding: 12px 12px 0; min-width: 0; }
.rp-heading, .rp-settings, .rp-only-large, .rp-tile-note { display: none; }
.rp-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px 6px; }
.rp-grid[data-count='6'] { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.rp-tile { display: flex; min-width: 0; flex-direction: column; align-items: center; gap: 5px; cursor: pointer; text-align: center; border-radius: 14px; transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1), background-color 150ms ease, box-shadow 150ms ease; }
.rp-tile:active { transform: scale(0.96); }
.rp-tile:focus-visible, .rp-cta:focus-visible { outline: 3px solid var(--color-ocre-400); outline-offset: 2px; }
/* A small painted card, on the cream the objects were painted on */
.rp-object {
  display: grid; place-items: center; width: clamp(48px, 7.6dvh, 66px); aspect-ratio: 1; flex-shrink: 0; border-radius: 13px;
  background: var(--color-creme-100); box-shadow: 0 0 0 1.5px var(--color-creme-300), 0 2px 0 1px var(--color-creme-300);
  transition: background-color 150ms ease, box-shadow 150ms ease;
}
.dark .rp-object { box-shadow: 0 2px 0 var(--color-creme-300); }
.rp-object img { width: 78%; height: 78%; object-fit: contain; transition: transform 260ms cubic-bezier(0.23, 1, 0.32, 1); }
.rp-tile[aria-pressed='true'] .rp-object { box-shadow: 0 0 0 3px var(--color-ocre-400), 0 4px 0 2px var(--color-ocre-700); }
.rp-tile[aria-pressed='true'] img { transform: scale(1.08) rotate(-3deg); }
.rp-tile-title { display: -webkit-box; font-size: 12.5px; font-weight: 700; line-height: 1.18; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.rp-tile-title.rp-only-large { display: none; }

.rp-go { padding: 12px 16px 14px; }
.rp-cta { display: inline-flex; width: 100%; align-items: center; justify-content: center; gap: 9px; }

.rp-settings-menu { position: relative; margin-left: auto; }
.rp-settings-btn { padding: 0 12px; gap: 7px; }
.rp-settings-pop { left: auto; right: 0; display: flex; flex-direction: column; gap: 14px; padding: 14px; transform-origin: calc(100% - 26px) top; }

.rp-custom { padding: 4px 16px 16px; overflow-y: auto; }
.rp-talk { display: flex; min-height: 0; flex-direction: column; margin-top: 10px; border-top: 1.5px solid var(--pp-line); }
/* Phones: during the talk the goals become one short line, so the conversation gets the room */
@container (max-width: 759px) {
  .is-talk .rp-roles { display: none; }
  .is-talk .rp-title { font-size: 19px; }
  .is-talk .rp-goals { flex-flow: row wrap; gap: 3px 12px; margin-top: 5px; }
  .is-talk .rp-goals li { gap: 5px; font-size: 13.5px; }
  .is-talk .rp-goal-no { width: 18px; height: 18px; font-size: 11.5px; }
}
.rp-done { padding: 12px 16px 14px; border-top: 1px solid var(--pp-line); }
.rp-talk > :last-child { border-radius: 0 0 15px 15px; }

@media (hover: hover) and (pointer: fine) {
  .rp-tile:hover img { transform: scale(1.08) rotate(-3deg); }
}
/* Phones: Tuca never grows past the painting, and leaves when it is only a strip */
@container (max-width: 759px) {
  .rp-scene-art { container: rp-art / size; }
  .rp-scene .pp-tuca .tuca { height: min(clamp(78px, 14.5dvh, 142px), 100cqh - 6px); }
  @container rp-art (max-height: 75px) { .rp-scene .pp-tuca { display: none; } }
}
@media (max-height: 760px) {
  @container (max-width: 759px) {
    .rp-picker { padding-top: 8px; }
    .rp-grid { gap: 5px 6px; }
    .rp-tile { gap: 4px; }
    .rp-go { padding-top: 10px; }
  }
}
@media (max-height: 700px) {
  @container (max-width: 759px) {
    .rp-sheet.is-setup { grid-template-rows: minmax(92px, 1fr) auto auto auto; }
    .rp-scene .pp-bubble { display: none; }
    .rp-roles { font-size: 13.5px; }
    .rp-goals { gap: 2px; margin-top: 5px; }
    .rp-goals li { font-size: 13.5px; }
    .rp-goal-no { width: 18px; height: 18px; font-size: 11.5px; }
    .rp-title { font-size: 19px; }
    .rp-tile-title { font-size: 12px; }
    .rp-go { padding: 8px 14px 10px; }
    .rp-cta { min-height: 46px; }
    .rp-sheet.is-talk { grid-template-rows: auto minmax(0, 1fr); }
    .is-talk .rp-scene { display: none; }
    .is-talk .rp-mission { padding-top: 10px; }
  }
}

@container (min-width: 760px) {
  .rp-book { height: min(740px, 100dvh - 48px); }
  .rp-sheet, .rp-sheet.is-setup, .rp-sheet.is-custom, .rp-sheet.is-talk { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) auto auto; }
  .rp-sheet.is-talk { grid-template-columns: minmax(0, 0.8fr) minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) auto; }
  .rp-sheet.is-custom { grid-template-rows: minmax(0, 1fr); }
  .rp-scene { grid-area: 1 / 1; }
  .rp-scene .pp-scene { border-radius: 15px 0 0 0; }
  .is-custom .pp-scene { border-radius: 15px 0 0 15px; -webkit-mask: none; mask: none; }
  .rp-scene .pp-tuca .tuca { height: clamp(120px, 25dvh, 220px); }
  .is-talk .rp-scene .pp-tuca .tuca { height: clamp(120px, 24dvh, 200px); }
  .rp-scene .pp-bubble { max-width: 250px; margin-bottom: clamp(20px, 8dvh, 90px); }
  .rp-mission { grid-area: 2 / 1; padding: 8px 30px 0; }
  .is-talk .rp-mission { padding-bottom: 26px; }
  .rp-go { grid-area: 3 / 1; padding: 18px 30px 24px; }
  .rp-title { font-size: 29px; }
  .rp-roles, .rp-objective { margin-top: 5px; font-size: 16px; }
  .rp-goals { gap: 7px; margin-top: 12px; }
  .rp-goals li { font-size: 15.5px; }
  .rp-goal-no { width: 22px; height: 22px; font-size: 13px; }

  .rp-picker, .rp-custom, .rp-talk { grid-column: 2; grid-row: 1 / -1; min-height: 0; margin: 0; border: 0; }
  /* The fold between the pages */
  .rp-picker, .rp-custom, .rp-talk { background: linear-gradient(90deg, color-mix(in srgb, var(--color-shadow) 20%, transparent), transparent 34px); border-left: 2px dashed var(--pp-line); }
  .rp-picker { display: flex; flex-direction: column; gap: 14px; padding: 22px 26px 22px; }
  .rp-custom { padding: 18px 30px; }
  .rp-heading { display: block; font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: clamp(21px, 2.4cqi, 27px); font-weight: 700; line-height: 1.15; letter-spacing: -0.01em; }
  .rp-grid, .rp-grid[data-count='6'] { flex: 1; min-height: 0; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: minmax(0, 1fr); gap: 8px; }
  .rp-tile { flex-direction: row; gap: 13px; padding: 6px 10px 6px 9px; text-align: left; }
  .rp-tile.is-wide { grid-column: 1 / -1; }
  .rp-tile[aria-pressed='true'] { background: var(--pp-tint); }
  .rp-tile-text { min-width: 0; }
  .rp-object { width: clamp(54px, 9.6dvh, 84px); }
  .rp-tile-title { font-size: 15.5px; }
  .rp-tile-title.rp-only-small { display: none; }
  .rp-tile-title.rp-only-large { display: -webkit-box; font-size: 17px; }
  .rp-tile-note { display: -webkit-box; margin-top: 2px; font-size: 13.5px; line-height: 1.28; color: var(--pp-ink-soft); -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .rp-settings { display: grid; grid-template-columns: minmax(0, 0.68fr) minmax(0, 1fr); gap: 14px; padding-top: 14px; border-top: 1.5px solid var(--pp-line); }
  .rp-settings-menu { display: none; }
  .rp-talk > :last-child { border-radius: 0 0 15px 0; }
}
@container (min-width: 760px) and (max-width: 899px) {
  .rp-settings { grid-template-columns: minmax(0, 1fr); gap: 8px; }
  .rp-settings p + div + p { display: none; }
  .rp-tile-note { -webkit-line-clamp: 1; }
}
@media (hover: hover) and (pointer: fine) {
  @container (min-width: 760px) { .rp-tile:hover { background: var(--pp-tint); } }
}
@media (prefers-reduced-motion: reduce) {
  .rp-scene-art, .rp-mission { animation-name: fade-in; }
  .rp-tile, .rp-object img { transition: none; }
}
`;
