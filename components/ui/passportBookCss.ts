import { paintedThemeCss } from '@/components/ui/paintedTheme';

/**
 * The Palavras page as one spread of the passport, with the height of the window.
 * Only the list on the right page scrolls. Phones show one page at a time, behind two tabs.
 * Same breakpoint as the dashboard (container queries at 760px).
 */
export const PASSPORT_BOOK_CSS = `
${paintedThemeCss('.vb-desk')}
.vb-desk { color: var(--color-text-primary); }
.vb-desk .pp-shell { --color-primary: var(--pp-cover); --color-primary-dark: var(--pp-cover-deep); }
.dark .vb-desk .pp-shell { --color-primary: var(--color-oliva-300); --color-primary-dark: color-mix(in srgb, var(--color-oliva-300) 70%, var(--color-creme-50)); }

.vb-book { height: calc(100dvh - 96px - env(safe-area-inset-bottom, 0px)); }
.vb-sheet {
  position: relative; display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); height: 100%; border-radius: 15px; color: var(--pp-ink);
  background: linear-gradient(180deg, var(--pp-paper), var(--pp-paper-2));
  box-shadow: 0 2px 0 var(--pp-edge), 0 4px 0 var(--pp-paper-2), 0 5px 0 var(--pp-edge);
}
.vb-left, .vb-right { display: flex; min-width: 0; min-height: 0; flex-direction: column; animation: vb-page-in 220ms cubic-bezier(0.23, 1, 0.32, 1) both; }
@keyframes vb-page-in { from { opacity: 0; transform: translateY(6px); } }
.vb-sheet[data-page='left'] .vb-right, .vb-sheet[data-page='right'] .vb-left { display: none; }

/* Phones: the two pages of the book */
.vb-tabs {
  position: absolute; z-index: 6; inset: 10px 10px auto; display: grid; grid-template-columns: 1fr 1.35fr; gap: 4px; padding: 4px; border-radius: 16px;
  background: var(--pp-paper); box-shadow: 0 8px 18px -8px color-mix(in srgb, var(--color-shadow) 50%, transparent);
}
.vb-tabs button { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 42px; border-radius: 12px; cursor: pointer; font-size: 15px; font-weight: 700; color: var(--pp-ink-soft); transition: background-color 150ms ease, color 150ms ease, transform 140ms cubic-bezier(0.23, 1, 0.32, 1); }
.vb-tabs button:active { transform: scale(0.97); }
.vb-tabs button[aria-current] { background: var(--color-ocre-400); color: var(--color-tinta-900); }
.vb-tabs span { font-size: 13px; font-variant-numeric: tabular-nums; opacity: 0.8; }

/* Today's review */
.vb-scene { flex: 1; min-height: 0; }
.vb-scene .pp-scene { height: 100%; }
.vb-scene .pp-tuca .tuca { height: clamp(84px, 17dvh, 160px); }
.vb-scene .pp-bubble { max-width: 210px; }
.vb-today { display: flex; flex-direction: column; padding: 6px 16px 14px; }
.vb-title { font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 24px; font-weight: 700; line-height: 1.12; letter-spacing: -0.01em; text-wrap: balance; }
.vb-sub { margin-top: 4px; font-size: 14.5px; line-height: 1.38; color: var(--pp-ink-soft); text-wrap: pretty; }
.vb-progress { display: flex; align-items: center; gap: 11px; margin-top: 9px; font-size: 13.5px; font-weight: 700; color: var(--pp-ink-soft); }
.vb-progress-track { flex: 1; height: 8px; overflow: hidden; border-radius: 9999px; background: var(--color-surface-raised); }
.vb-progress-track span { display: block; height: 100%; border-radius: 9999px; background: var(--color-success); transform-origin: left; transition: transform 600ms cubic-bezier(0.23, 1, 0.32, 1); }

.vb-round { display: flex; align-items: flex-start; gap: 6px; margin-top: 11px; }
.vb-round ul { display: flex; flex: 1; min-width: 0; gap: 6px; margin-left: -16px; padding-left: 16px; overflow-x: auto; scrollbar-width: none; -webkit-mask: linear-gradient(90deg, transparent, var(--color-preto) 16px calc(100% - 22px), transparent); mask: linear-gradient(90deg, transparent, var(--color-preto) 16px calc(100% - 22px), transparent); }
.vb-round ul::-webkit-scrollbar { display: none; }
.vb-round li { display: inline-flex; flex-shrink: 0; align-items: center; gap: 7px; height: 34px; padding: 0 11px; border-radius: 10px; background: var(--color-surface); box-shadow: inset 0 0 0 1px var(--color-border); font-size: 14.5px; font-weight: 600; white-space: nowrap; }
.vb-round li span { width: 7px; height: 7px; border-radius: 9999px; }
.vb-shuffle { display: grid; place-items: center; width: 40px; height: 34px; flex-shrink: 0; border-radius: 10px; cursor: pointer; background: var(--pp-tint); transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1); }
.vb-shuffle:active { transform: scale(0.93); }

.vb-cta { display: inline-flex; flex: none; align-items: center; justify-content: center; gap: 9px; margin-top: 13px; }
.vb-modes { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 14px; }
.vb-mode { display: flex; align-items: center; gap: 10px; min-width: 0; padding: 7px 9px 7px 7px; border-radius: 15px; cursor: pointer; text-align: left; box-shadow: inset 0 0 0 2px var(--pp-line); transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1), background-color 150ms ease; }
.vb-mode:active { transform: scale(0.97); }
.vb-mode:disabled, .vb-shuffle:disabled { opacity: 0.6; cursor: wait; }
/* A cream card, the paper these objects were painted on */
.vb-object { display: grid; place-items: center; width: 48px; height: 48px; flex-shrink: 0; border-radius: 11px; background: var(--color-creme-100); color: var(--color-tinta-900); }
.vb-object img { width: 84%; height: 84%; object-fit: contain; }
.vb-mode-title { display: block; font-size: 15px; font-weight: 700; line-height: 1.2; }
/* The verb drill: a row of its own, with the record */
.vb-mode.is-drill { grid-column: 1 / -1; }
.vb-mode.is-drill .vb-mode-note { display: block; }
.vb-mode-note { display: none; margin-top: 2px; font-size: 13.5px; line-height: 1.28; color: var(--pp-ink-soft); }
.vb-mistakes { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 40px; margin-top: 8px; padding: 0 4px; border-radius: 10px; cursor: pointer; text-align: left; font-size: 14px; font-weight: 700; }
.vb-mistakes span span { font-weight: 500; color: var(--pp-ink-soft); }
.vb-mistakes svg { flex-shrink: 0; color: var(--pp-ink-soft); }

/* The words */
.vb-right { padding: 72px 0 0; }
.vb-words-head, .vb-tools, .vb-filters { padding: 0 12px; }
.vb-words-title { display: none; }
.vb-seg { display: flex; padding: 3px; border-radius: 13px; background: var(--color-surface-raised); }
.vb-seg button { display: inline-flex; flex: 1; align-items: center; justify-content: center; gap: 6px; min-width: 38px; min-height: 38px; padding: 0 8px; border-radius: 10px; cursor: pointer; font-size: 14.5px; font-weight: 700; color: var(--pp-ink-soft); transition: background-color 150ms ease, color 150ms ease; }
.vb-seg button[aria-pressed='true'] { background: var(--color-surface); color: var(--pp-ink); box-shadow: 0 1px 3px color-mix(in srgb, var(--color-shadow) 22%, transparent); }
.vb-words-head .vb-seg button { flex: 1 1 auto; }
.vb-seg-count { font-size: 13px; font-weight: 600; font-variant-numeric: tabular-nums; opacity: 0.85; }
.vb-tools { display: flex; gap: 7px; margin-top: 8px; }
.vb-tools.is-last { padding-bottom: 12px; }
.vb-search { position: relative; flex: 1; min-width: 0; }
.vb-search > svg { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--pp-ink-soft); pointer-events: none; }
.vb-search input { width: 100%; height: 44px; padding: 0 36px 0 37px; border-radius: 13px; background: var(--color-surface); box-shadow: inset 0 0 0 1.5px var(--color-border-strong); font-size: 16px; color: var(--pp-ink); outline: none; }
.vb-search input::placeholder { color: var(--pp-ink-soft); }
.vb-search input::-webkit-search-cancel-button { display: none; }
.vb-search input:focus-visible { box-shadow: inset 0 0 0 2.5px var(--color-ocre-400); }
.vb-search button { position: absolute; right: 3px; top: 3px; display: grid; place-items: center; width: 38px; height: 38px; border-radius: 10px; cursor: pointer; color: var(--pp-ink-soft); }
.vb-filters { display: flex; gap: 6px; margin-top: 8px; padding-bottom: 9px; overflow-x: auto; scrollbar-width: none; }
.vb-filters::-webkit-scrollbar { display: none; }
.vb-filters button { display: inline-flex; flex-shrink: 0; align-items: center; gap: 6px; min-height: 34px; padding: 0 12px; border-radius: 9999px; cursor: pointer; font-size: 14px; font-weight: 700; color: var(--pp-ink-soft); box-shadow: inset 0 0 0 1.5px var(--pp-line); transition: background-color 150ms ease, color 150ms ease; }
.vb-filters button span { font-size: 13px; font-weight: 600; font-variant-numeric: tabular-nums; }
.vb-filters button[aria-pressed='true'] { background: var(--color-ocre-400); color: var(--color-tinta-900); box-shadow: none; }

.vb-list { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 12px 12px 18px; border-top: 1.5px solid var(--pp-line); scrollbar-width: thin; scrollbar-color: var(--color-border-strong) transparent; animation: fade-in 180ms ease both; outline: none; }
.vb-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(138px, 1fr)); gap: 12px; }
.vb-card { display: flex; min-width: 0; flex-direction: column; padding: 6px; border-radius: 16px; background: var(--color-surface); box-shadow: 0 0 0 1px var(--color-border), 0 3px 0 var(--color-border); content-visibility: auto; contain-intrinsic-size: auto 210px; }
.vb-photo { position: relative; aspect-ratio: 4 / 3; overflow: hidden; border-radius: 11px; background: var(--color-creme-200); }
.dark .vb-photo img { filter: brightness(0.86); }
.vb-photo .vb-photo-tag { position: absolute; inset: 9%; width: 82%; height: 82%; object-fit: contain; }
.vb-photo-audio { position: absolute; right: 6px; bottom: 6px; }
.vb-photo-audio button { box-shadow: 0 2px 6px color-mix(in srgb, var(--color-shadow) 35%, transparent); }
.vb-card-text { display: flex; flex: 1; flex-direction: column; padding: 8px 5px 4px; }
.vb-word { font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 17px; font-weight: 700; line-height: 1.18; overflow-wrap: anywhere; }
.vb-meaning { margin-top: 2px; font-size: 14px; line-height: 1.3; color: var(--pp-ink-soft); }
.vb-stage { margin-top: auto; padding-top: 9px; font-size: 13px; color: var(--pp-ink-soft); }
.vb-stage > span { display: block; margin-top: 5px; }
.vb-rows { display: flex; flex-direction: column; gap: 7px; }

.vb-desk :is(.vb-tabs, .vb-seg, .vb-filters) button:focus-visible, .vb-mode:focus-visible, .vb-shuffle:focus-visible, .vb-mistakes:focus-visible, .vb-cta:focus-visible { outline: 3px solid var(--color-ocre-400); outline-offset: 2px; }

/* Verbs: cards that open a verb */
.vb-verb { cursor: pointer; text-align: left; transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1); contain-intrinsic-size: auto 172px; }
.vb-verb:active { transform: scale(0.97); }
.vb-verb:focus-visible { outline: 3px solid var(--color-ocre-400); outline-offset: 2px; }
.vb-badge { padding: 1px 8px; border-radius: 7px; background: var(--color-verb-bg); color: var(--color-verb); font-size: 13px; font-weight: 700; white-space: nowrap; }
.vb-conjugate { flex-shrink: 0; min-height: 44px; padding: 0 16px; border-radius: 13px; cursor: pointer; font-size: 15px; font-weight: 700; background: var(--color-ocre-400); color: var(--color-tinta-900); box-shadow: 0 3px 0 var(--color-ocre-700); transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 140ms cubic-bezier(0.23, 1, 0.32, 1); }
.vb-conjugate:active { transform: translateY(3px); box-shadow: 0 0 0 var(--color-ocre-700); }
.vb-conjugate:focus-visible { outline: 3px solid var(--color-ocre-400); outline-offset: 2px; }
.vb-record { display: flex; align-items: center; gap: 11px; margin-top: 11px; font-size: 14.5px; color: var(--pp-ink-soft); }
.vb-record b { display: block; font-size: 17px; font-weight: 700; line-height: 1.2; color: var(--pp-ink); font-variant-numeric: tabular-nums; }

/* One open verb. Phones: verb, tenses and forms stacked, and only the forms scroll */
.is-verb .vb-sheet { grid-template-rows: auto minmax(0, 1fr); }
.vb-verb-head { position: relative; flex-shrink: 0; height: clamp(92px, 17dvh, 168px); overflow: hidden; border-radius: 15px 15px 0 0; background: var(--color-creme-200); }
.dark .vb-verb-head img { filter: brightness(0.8); }
.vb-back { position: absolute; z-index: 2; left: 10px; top: 10px; display: inline-flex; align-items: center; gap: 7px; height: 44px; padding: 0 15px 0 11px; border-radius: 14px; cursor: pointer; background: var(--pp-paper); font-size: 15px; font-weight: 700; box-shadow: 0 8px 18px -8px color-mix(in srgb, var(--color-shadow) 50%, transparent); transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1); }
.vb-back:active { transform: scale(0.96); }
.vb-verb-name { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 10px 16px 0; }
.vb-verb-name h2 { font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 31px; font-weight: 700; line-height: 1.05; letter-spacing: -0.015em; overflow-wrap: anywhere; }
.vb-verb-name p { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 9px; margin-top: 3px; font-size: 16px; line-height: 1.3; color: var(--pp-ink-soft); }
.vb-tenses { display: flex; gap: 6px; padding: 11px 16px 12px; overflow-x: auto; scrollbar-width: none; }
.vb-tenses::-webkit-scrollbar { display: none; }
.vb-tense-group { display: flex; gap: 6px; }
.vb-tense-group > span { display: none; }
.vb-tenses button { flex-shrink: 0; min-height: 38px; padding: 0 13px; border-radius: 9999px; cursor: pointer; font-size: 14.5px; font-weight: 700; color: var(--pp-ink-soft); box-shadow: inset 0 0 0 1.5px var(--pp-line); transition: background-color 150ms ease, color 150ms ease; }
.vb-tenses button[aria-pressed='true'] { background: var(--color-ocre-400); color: var(--color-tinta-900); box-shadow: none; }
.vb-tenses button:focus-visible, .vb-back:focus-visible, .vb-step:focus-visible { outline: 3px solid var(--color-ocre-400); outline-offset: 2px; }
.is-verb .vb-right { padding: 0; animation: none; }
.is-verb .vb-list { padding-inline: 16px; }
.vb-form { display: grid; grid-template-columns: 5.25rem minmax(0, 1fr) auto; align-items: center; gap: 12px; min-height: 44px; padding: 3px 0; border-bottom: 1px solid var(--pp-line); }
.vb-form > span { font-size: 15.5px; color: var(--pp-ink-soft); }
.vb-form > b { font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 20px; font-weight: 700; line-height: 1.2; overflow-wrap: anywhere; }
.vb-forms { display: grid; grid-template-columns: minmax(0, 1fr); }
.vb-example { display: flex; align-items: flex-start; gap: 12px; padding: 11px 0; }
.vb-example + .vb-example { border-top: 1px solid var(--pp-line); }
.vb-steps { display: flex; flex-shrink: 0; gap: 10px; padding: 11px 16px 14px; border-top: 1.5px solid var(--pp-line); }
.vb-step { display: inline-flex; align-items: center; justify-content: center; }

/* Phones: a two-way choice next to the search is one button that switches to the other */
@container (max-width: 759px) {
  .vb-tools .vb-seg button[aria-pressed='true'] { display: none; }
  .vb-tools .vb-seg button { color: var(--pp-ink); }
}
@media (max-height: 700px) {
  @container (max-width: 759px) {
    .vb-title { font-size: 21px; }
    .vb-scene .pp-bubble { display: none; }
    .vb-round { margin-top: 8px; }
    .vb-cta { margin-top: 10px; min-height: 46px; }
    .vb-modes { gap: 8px; margin-top: 11px; }
    .vb-modes .vb-object { width: 38px; height: 38px; }
    .vb-mode.is-drill .vb-mode-note, .vb-mistakes span span { display: none; }
    .vb-mistakes { margin-top: 4px; }
    .vb-today { padding-bottom: 9px; }
  }
}
@container (max-width: 359px) {
  .vb-mode { gap: 8px; }
  .vb-object { width: 40px; height: 40px; }
  .vb-mode-title { font-size: 14px; }
}

@container (min-width: 760px) {
  .vb-book { height: min(780px, 100dvh - 48px); }
  .vb-book.is-single { max-width: 620px; }
  .vb-book:not(.is-single) .vb-sheet { grid-template-columns: minmax(0, 0.82fr) minmax(0, 1fr); }
  .vb-tabs { display: none; }
  .vb-sheet .vb-left, .vb-sheet[data-page] .vb-left, .vb-sheet[data-page] .vb-right { display: flex; animation: none; }
  .vb-book:not(.is-single) .pp-scene { border-radius: 15px 0 0 0; }
  .vb-scene .pp-tuca .tuca { height: clamp(116px, 23dvh, 206px); }
  .vb-scene .pp-bubble { max-width: 236px; margin-bottom: clamp(20px, 7dvh, 76px); }
  .vb-today { padding: 8px 28px 24px; }
  .vb-title { font-size: 29px; }
  .vb-sub { font-size: 16px; }
  .vb-round ul { flex-wrap: wrap; max-height: 114px; margin: 0; padding: 0; overflow: hidden; -webkit-mask: none; mask: none; }
  .vb-mode-note { display: block; }
  .vb-mode { padding: 9px 11px 9px 9px; }
  .vb-object { width: 54px; height: 54px; }

  /* The fold between the pages */
  .vb-right { padding: 20px 0 0; border-left: 2px dashed var(--pp-line); border-radius: 0 15px 15px 0; background: linear-gradient(90deg, color-mix(in srgb, var(--color-shadow) 20%, transparent), transparent 34px); }
  .vb-words-head { display: flex; align-items: center; justify-content: space-between; gap: 14px; }
  .vb-words-head .vb-seg button { padding: 0 12px; }
  .vb-words-title { display: block; font-size: clamp(21px, 2.3cqi, 27px); }
  .vb-words-head, .vb-tools, .vb-filters { padding-inline: 24px; }
  .vb-tools { margin-top: 13px; }
  .vb-filters { margin-top: 11px; padding-bottom: 13px; }
  .vb-list { padding: 16px 24px 22px; }
  .vb-cards { grid-template-columns: repeat(auto-fill, minmax(146px, 1fr)); gap: 14px; }

  .is-verb .vb-sheet { grid-template-rows: minmax(0, 1fr); }
  .is-verb .vb-left { overflow-y: auto; scrollbar-width: none; }
  .vb-verb-head { flex: 1 1 0; height: auto; min-height: 130px; border-radius: 15px 0 0 0; }
  .vb-verb-name { padding: 16px 28px 0; }
  .vb-verb-name h2 { font-size: clamp(36px, 4.6cqi, 50px); }
  .vb-tenses { flex-direction: column; gap: 9px; padding: 16px 28px 26px; overflow: visible; }
  .vb-tense-group { position: relative; flex-wrap: wrap; padding-left: 68px; }
  .vb-tense-group > span { position: absolute; left: 0; top: 0; display: block; line-height: 36px; font-size: 14px; font-weight: 700; color: var(--pp-ink-soft); }
  .vb-tenses button { min-height: 36px; }
  .vb-steps { padding: 13px 24px 18px; }
  .is-verb .vb-list { padding: 22px 24px 20px; border-top: 0; }
  .vb-form { min-height: 48px; }
}
@container (min-width: 980px) {
  .vb-forms.is-pair { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: 26px; }
  .vb-form { grid-template-columns: 3.75rem minmax(0, 1fr) auto; }
}
@container (min-width: 760px) and (max-width: 939px) {
  .vb-modes { grid-template-columns: 1fr; gap: 8px; }
  /* The verb drill: a row of its own, with the record */
.vb-mode.is-drill { grid-column: 1 / -1; }
.vb-mode.is-drill .vb-mode-note { display: block; }
.vb-mode-note { display: none; }
}
@media (hover: hover) and (pointer: fine) {
  .vb-mode:hover:not(:disabled), .vb-shuffle:hover:not(:disabled), .vb-mistakes:hover { background: var(--pp-tint); }
  .vb-tabs button:hover, .vb-seg button:hover, .vb-filters button:hover { color: var(--pp-ink); }
  .vb-tabs button[aria-current]:hover, .vb-filters button[aria-pressed='true']:hover { color: var(--color-tinta-900); }
}
@media (max-height: 860px) {
  @container (min-width: 760px) { .vb-round ul { max-height: 74px; } }
}
@media (max-height: 760px) {
  @container (min-width: 760px) {
    .vb-round ul { max-height: 34px; }
    .vb-today { padding-bottom: 18px; }
    .vb-title { font-size: 26px; }
  }
}
@media (prefers-reduced-motion: reduce) {
  .vb-verb { transition: none; }
  .vb-left, .vb-right { animation-name: fade-in; }
  .vb-progress-track span { transition: none; }
}
`;
