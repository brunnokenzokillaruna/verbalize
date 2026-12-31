/**
 * The grammar guide, on top of PASSPORT_BOOK_CSS. On phones an open subject is a title, its
 * parts and the text: only the text scrolls. Same breakpoint as the other books (760px).
 */
export const GRAMMAR_CSS = `
.gr-group + .gr-group { margin-top: 20px; }
.gr-group h3 { font-size: 15px; font-weight: 700; color: var(--pp-ink-soft); }
.gr-row { display: flex; align-items: center; gap: 12px; min-height: 60px; padding: 10px 2px; border-bottom: 1px solid var(--pp-line); transition: background-color 150ms ease; }
.gr-row > svg { flex-shrink: 0; color: var(--pp-ink-soft); }
.gr-row-title { display: block; font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 18px; font-weight: 700; line-height: 1.2; }
.gr-row-note { display: block; margin-top: 3px; font-size: 14.5px; line-height: 1.35; color: var(--pp-ink-soft); text-wrap: pretty; }
.gr-row.is-closed .gr-row-title { color: var(--pp-ink-soft); }
.gr-row-state { display: inline-flex; flex-shrink: 0; align-items: center; gap: 5px; font-size: 13.5px; font-weight: 700; color: var(--pp-ink-soft); font-variant-numeric: tabular-nums; }
.gr-row:focus-visible, .gr-back:focus-visible, .gr-parts button:focus-visible, .gr-speak:focus-visible { outline: 3px solid var(--color-ocre-400); outline-offset: 2px; }
@media (hover: hover) and (pointer: fine) { a.gr-row:hover, .gr-speak:hover, .gr-back:hover { background: var(--pp-tint); } }

.is-topic .vb-sheet { grid-template-rows: auto minmax(0, 1fr); }
.is-topic .vb-right { padding: 0; animation: none; }
.gr-scene, .gr-summary { display: none; }
.gr-name { display: flex; align-items: center; gap: 8px; padding: 10px 14px 0 8px; }
.gr-back { display: grid; place-items: center; width: 44px; height: 44px; flex-shrink: 0; border-radius: 13px; cursor: pointer; transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1); }
.gr-back:active { transform: scale(0.94); }
.gr-chapter { font-size: 13.5px; font-weight: 600; line-height: 1.2; color: var(--pp-ink-soft); }
.gr-name h2 { font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 22px; font-weight: 700; line-height: 1.1; letter-spacing: -0.01em; text-wrap: balance; }
.gr-parts { position: relative; display: flex; gap: 6px; padding: 10px 14px 11px; overflow-x: auto; scrollbar-width: none; }
.gr-parts::-webkit-scrollbar { display: none; }
.gr-parts button { flex-shrink: 0; min-height: 40px; padding: 0 13px; border-radius: 9999px; cursor: pointer; font-size: 14.5px; font-weight: 700; color: var(--pp-ink-soft); box-shadow: inset 0 0 0 1.5px var(--pp-line); transition: background-color 150ms ease, color 150ms ease; }
.gr-parts button[aria-current] { background: var(--color-ocre-400); color: var(--color-tinta-900); box-shadow: none; }

.gr-body { display: flex; flex-direction: column; gap: 16px; padding: 16px 16px 22px; }
.gr-body > * { flex-shrink: 0; }
.gr-text, .gr-list { max-width: 62ch; font-size: 16.5px; line-height: 1.55; text-wrap: pretty; }
.gr-list { padding-left: 20px; list-style: disc; }
.gr-list li + li { margin-top: 6px; }
.gr-case { margin-top: 10px; margin-bottom: -8px; font-size: 17.5px; font-weight: 700; line-height: 1.3; text-wrap: balance; }
.vb-title + .gr-case { margin-top: 0; }
.gr-case + .gr-table { margin-top: 4px; }
.gr-fr { font-weight: 700; }
.gr-mark { padding: 1px 5px; border-radius: 6px; font-weight: 700; color: inherit; background: var(--color-highlight-bg); -webkit-box-decoration-break: clone; box-decoration-break: clone; }
.gr-sentence { min-width: 0; font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 19px; font-weight: 700; line-height: 1.35; }
.gr-pt { margin-top: 2px; font-size: 15.5px; line-height: 1.4; color: var(--pp-ink-soft); }
.gr-why { margin-top: 5px; font-size: 15px; line-height: 1.45; text-wrap: pretty; }
.gr-speak { display: grid; place-items: center; width: 44px; height: 44px; margin: -6px -6px -6px 0; flex-shrink: 0; border-radius: 9999px; cursor: pointer; color: var(--color-primary); transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1), background-color 150ms ease; }
.gr-speak:active { transform: scale(0.9); }

.gr-tip { display: flex; align-items: center; gap: 10px; padding: 10px 14px 10px 8px; border-radius: 16px; background: var(--color-surface); box-shadow: inset 0 0 0 1.5px var(--color-border-strong); font-size: 16px; line-height: 1.42; }
.gr-tip[data-tone='good'] { background: var(--color-success-bg); box-shadow: inset 0 0 0 1.5px var(--color-success); }
.gr-tip[data-tone='almost'] { background: var(--color-warning-bg); box-shadow: inset 0 0 0 1.5px var(--color-warning-border); }

.gr-versus { display: grid; gap: 10px; }
.gr-versus > div { padding: 12px 14px 13px; border-radius: 16px; background: var(--color-verb-bg); }
.gr-versus > div + div { background: var(--color-vocab-bg); }
.gr-versus .gr-mark { background: color-mix(in srgb, var(--color-ocre-400) 55%, transparent); }
.gr-versus-head { margin-bottom: 3px; font-size: 14.5px; font-weight: 700; }

.gr-table { overflow-x: auto; border-radius: 14px; background: var(--color-surface); box-shadow: inset 0 0 0 1px var(--color-border-strong); scrollbar-width: thin; }
.gr-table table { width: 100%; border-collapse: collapse; font-size: 15.5px; line-height: 1.4; }
.gr-table th { padding: 9px 8px 8px 12px; text-align: left; vertical-align: bottom; font-size: 14px; font-weight: 700; color: var(--pp-ink-soft); }
.gr-table td { padding: 9px 8px 9px 12px; vertical-align: middle; border-top: 1px solid var(--color-border); overflow-wrap: break-word; }
.gr-cell + .gr-cell { margin-top: 5px; }
.gr-gloss { display: block; font-size: 13.5px; font-weight: 400; line-height: 1.3; color: var(--pp-ink-soft); }
.gr-table .gr-table-audio { width: 40px; padding: 4px 2px 4px 0; }
.gr-table .gr-speak { margin: 0; width: 40px; }
@container (max-width: 759px) { .gr-table th, .gr-table td { padding-left: 9px; padding-right: 4px; } .gr-table table { font-size: 15px; } .gr-table .gr-mark { padding-inline: 3px; } }
/* Some letters of a word: no gap may split it. */
.gr-fr .gr-mark.is-inside, .gr-table .gr-mark.is-inside, .gr-mark.is-inside { padding-inline: 0; border-radius: 3px; }

.gr-examples li { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; padding: 11px 0; }
.gr-examples li + li, .gr-mistakes li + li { border-top: 1px solid var(--pp-line); }
.gr-examples li:first-child, .gr-mistakes li:first-child { padding-top: 0; }
.gr-mistakes li { padding: 13px 0; }
.gr-wrong, .gr-right { display: flex; align-items: baseline; gap: 8px; min-width: 0; margin-top: 4px; font-size: 18px; font-weight: 700; line-height: 1.35; }
.gr-wrong svg, .gr-right svg { flex-shrink: 0; align-self: center; }
.gr-wrong { font-weight: 500; }
.gr-wrong s { text-decoration-color: var(--color-error); text-decoration-thickness: 2px; }
.gr-wrong svg { color: var(--color-error); }
.gr-right svg { color: var(--color-success); }

.gr-count { font-size: 14.5px; font-weight: 600; color: var(--pp-ink-soft); font-variant-numeric: tabular-nums; }
.gr-gap { font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 23px; font-weight: 700; line-height: 1.4; }
.gr-blank { display: inline-block; width: 2.6em; border-bottom: 3px solid currentColor; }

@container (min-width: 760px) {
  .is-topic .vb-sheet { grid-template-rows: minmax(0, 1fr); }
  .is-topic .vb-left { overflow-y: auto; scrollbar-width: none; }
  .gr-scene { display: block; flex: 1 1 0; min-height: 90px; overflow: hidden; border-radius: 15px 0 0 0; background: var(--color-creme-200); }
  .gr-scene img { width: 100%; height: 100%; object-fit: cover; }
  .dark .gr-scene img { filter: brightness(0.8); }
  .gr-name { align-items: flex-start; padding: 16px 28px 0 18px; }
  .gr-chapter { padding-top: 5px; font-size: 14.5px; }
  .gr-name h2 { margin-top: 3px; font-size: clamp(27px, 3.1cqi, 34px); }
  .gr-summary { display: block; padding: 10px 28px 0; font-size: 16px; line-height: 1.45; color: var(--pp-ink-soft); text-wrap: pretty; }
  .gr-summary-phone { display: none; }
  .gr-parts { flex-wrap: wrap; flex-shrink: 0; padding: 15px 28px 24px; overflow: visible; }
  .is-topic .gr-body { gap: 18px; padding: 22px 26px 26px; border-top: 0; }
  .gr-sentence { font-size: 20px; }
}
@container (min-width: 900px) {
  .gr-versus { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
}
@media (max-height: 740px) {
  @container (min-width: 760px) { .gr-scene { display: none; } }
}
@media (prefers-reduced-motion: reduce) { .gr-speak, .gr-back { transition: none; } }
`;
