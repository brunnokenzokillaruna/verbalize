import { paintedThemeCss } from '@/components/ui/paintedTheme';

/** What the profile adds to the passport book (passportBookCss.ts), plus its two dialogs. */
export const PROFILE_CSS = `
.is-profile .vb-tabs { grid-template-columns: repeat(4, auto); }
.is-profile .vb-tabs button { min-width: 0; padding: 0 4px; gap: 4px; font-size: 14.5px; }
.is-profile .vb-words-head { display: none; }
.is-profile .vb-list { border-top: 0; padding: 4px 16px 20px; }

/* The holder of the passport */
.pf-holder { display: flex; align-items: center; gap: 14px; }
.pf-photo {
  display: grid; place-items: center; flex-shrink: 0; width: 58px; height: 70px; border-radius: 9px; transform: rotate(-3deg);
  font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 24px; font-weight: 700; color: var(--color-creme-50);
  background: linear-gradient(160deg, var(--pp-cover), var(--pp-cover-deep));
  box-shadow: 0 0 0 4px var(--color-creme-50), 0 0 0 5px var(--color-creme-300), 0 7px 14px -6px color-mix(in srgb, var(--color-shadow) 55%, transparent);
}
.pf-name { display: -webkit-box; overflow: hidden; font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 27px; font-weight: 700; line-height: 1.08; letter-spacing: -0.015em; overflow-wrap: anywhere; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.pf-where { margin-top: 3px; font-size: 14.5px; line-height: 1.35; color: var(--pp-ink-soft); }
.pf-where b { font-weight: 700; color: var(--pp-ink); }
.pf-stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin-top: 13px; padding: 9px 0; border-block: 1.5px solid var(--pp-line); }
.pf-stats > div { display: flex; flex-direction: column-reverse; padding: 0 4px 0 12px; }
.pf-stats > div:first-child { padding-left: 0; }
.pf-stats > div + div { border-left: 1.5px dashed var(--pp-line); }
.pf-stats dd { font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 25px; font-weight: 700; line-height: 1.1; font-variant-numeric: tabular-nums; }
.pf-stats dt { font-size: 13.5px; line-height: 1.25; color: var(--pp-ink-soft); }
.pf-next { margin-top: 11px; overflow: hidden; font-size: 14.5px; color: var(--pp-ink-soft); text-overflow: ellipsis; white-space: nowrap; }
.pf-next b { color: var(--pp-ink); }

/* Sections of the right page */
.pf-block + .pf-block { margin-top: 20px; padding-top: 18px; border-top: 1.5px solid var(--pp-line); }
.pf-title { font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 20px; font-weight: 700; line-height: 1.2; letter-spacing: -0.01em; }
.pf-note { margin-top: 2px; font-size: 14.5px; line-height: 1.38; color: var(--pp-ink-soft); text-wrap: pretty; }
.pf-row { display: flex; width: 100%; align-items: center; gap: 13px; min-height: 58px; padding: 7px 0; text-align: left; }
.pf-row + .pf-row, .pf-row + .pf-sub { border-top: 1px solid var(--pp-line); }
.pf-row-main { display: block; font-size: 16px; font-weight: 700; line-height: 1.25; }
.pf-row-sub { display: block; margin-top: 1px; font-size: 14px; line-height: 1.35; color: var(--pp-ink-soft); }
button.pf-row { cursor: pointer; }
.pf-btn { display: inline-flex; flex-shrink: 0; align-items: center; justify-content: center; min-height: 44px; padding: 0 17px; border-radius: 13px; cursor: pointer; font-size: 15px; font-weight: 700; background: var(--color-ocre-400); color: var(--color-tinta-900); box-shadow: 0 3px 0 var(--color-ocre-700); transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 140ms cubic-bezier(0.23, 1, 0.32, 1); }
.pf-btn:active:not(:disabled) { transform: translateY(3px); box-shadow: 0 0 0 var(--color-ocre-700); }
.pf-btn.is-quiet { background: var(--color-surface-raised); color: var(--color-text-primary); box-shadow: 0 3px 0 var(--color-border-strong); }
.pf-btn.is-danger { background: var(--color-error-bg); color: var(--color-error); box-shadow: 0 3px 0 color-mix(in srgb, var(--color-error) 40%, transparent); }
.pf-btn:active:not(:disabled):is(.is-quiet, .is-danger) { box-shadow: none; }
.pf-btn:disabled { opacity: 0.6; cursor: wait; }
.pf-link { min-height: 40px; cursor: pointer; border-radius: 8px; font-size: 15px; font-weight: 700; color: var(--color-primary); text-decoration: underline; text-underline-offset: 3px; }
.pf-bar { display: block; height: 8px; margin-top: 6px; overflow: hidden; border-radius: 9999px; background: var(--color-surface-raised); }
.pf-bar > span { display: block; width: 100%; height: 100%; border-radius: 9999px; background: var(--color-success); transform-origin: left; }

/* One small booklet per language */
.pf-cover { position: relative; display: grid; place-items: center; flex-shrink: 0; width: 42px; height: 55px; border-radius: 4px 8px 8px 4px; background: linear-gradient(150deg, var(--c), var(--cd)); box-shadow: inset 4px 0 4px -3px color-mix(in srgb, var(--color-shadow) 55%, transparent), inset 0 0 0 1px color-mix(in srgb, var(--color-ocre-400) 45%, transparent), 2px 2px 0 var(--pp-edge); }
.pf-cover img { width: 23px; height: 23px; border-radius: 9999px; object-fit: cover; box-shadow: 0 0 0 1.5px var(--color-ocre-400); }
.pf-tag.is-paused { background: var(--color-ocre-400); color: var(--color-tinta-900); }
.pf-tag { padding: 1px 9px; border-radius: 9999px; background: var(--color-success-bg); color: var(--pp-ink); font-size: 13px; font-weight: 700; }

/* Questions about the learner */
.pf-field + .pf-field { margin-top: 20px; }
.pf-label { font-size: 16px; font-weight: 700; line-height: 1.3; }
.pf-input { width: 100%; height: 48px; margin-top: 9px; padding: 0 14px; border-radius: 13px; background: var(--color-surface); box-shadow: inset 0 0 0 1.5px var(--color-border-strong); font-size: 16px; color: var(--pp-ink); outline: none; }
.pf-input::placeholder { color: var(--pp-ink-soft); }
.pf-input:focus-visible { box-shadow: inset 0 0 0 2.5px var(--color-ocre-400); }
.pf-chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
.pf-chip { display: inline-flex; align-items: center; gap: 7px; min-height: 42px; padding: 0 14px; border-radius: 13px; cursor: pointer; font-size: 15px; font-weight: 600; background: var(--color-surface); box-shadow: inset 0 0 0 1.5px var(--color-border); transition: background-color 150ms ease, transform 140ms cubic-bezier(0.23, 1, 0.32, 1); }
.pf-chip:active { transform: scale(0.97); }
.pf-chip[aria-checked='true'] { background: var(--color-ocre-400); color: var(--color-tinta-900); font-weight: 700; box-shadow: none; }
.pf-chip svg { flex-shrink: 0; }

.pf-switch { position: relative; flex-shrink: 0; width: 50px; height: 30px; border-radius: 9999px; background: var(--color-border-strong); transition: background-color 160ms ease; }
.pf-switch::after { content: ''; position: absolute; left: 3px; top: 3px; width: 24px; height: 24px; border-radius: 9999px; background: var(--color-creme-50); box-shadow: 0 1px 3px color-mix(in srgb, var(--color-shadow) 35%, transparent); transition: transform 180ms cubic-bezier(0.23, 1, 0.32, 1); }
[aria-checked='true'] > .pf-switch { background: var(--color-oliva-500); }
[aria-checked='true'] > .pf-switch::after { transform: translateX(20px); }

.pf-save { position: absolute; z-index: 5; inset: auto 0 14px; display: flex; justify-content: center; pointer-events: none; }
.pf-save p { display: inline-flex; align-items: center; gap: 7px; min-height: 40px; padding: 0 16px; border-radius: 9999px; background: var(--color-tinta-900); color: var(--color-creme-50); font-size: 14.5px; font-weight: 700; box-shadow: 0 10px 22px -8px color-mix(in srgb, var(--color-shadow) 60%, transparent); pointer-events: auto; }
.dark .pf-save p { background: var(--color-creme-100); color: var(--color-tinta-900); }

.is-profile :is(.pf-btn, .pf-row, .pf-link, .pf-chip):focus-visible, .pf-dialog button:focus-visible { outline: 3px solid var(--color-ocre-400); outline-offset: 2px; }

@container (min-width: 760px) {
  .is-profile .vb-words-head { display: block; }
  .is-profile .vb-words-head .vb-seg button { min-height: 42px; font-size: 15.5px; }
  .is-profile .vb-list { margin-top: 16px; padding: 4px 24px 24px; }
  .pf-photo { width: 74px; height: 90px; font-size: 30px; }
  .pf-holder { gap: 18px; }
  .pf-name { font-size: 34px; }
  .pf-where { font-size: 16px; }
  .pf-stats { margin-top: 18px; padding: 12px 0; }
  .pf-stats dd { font-size: 29px; }
}
@media (max-height: 700px) {
  @container (max-width: 759px) {
    .pf-photo { width: 48px; height: 58px; font-size: 20px; }
    .pf-name { font-size: 23px; }
    .pf-stats { margin-top: 9px; padding: 6px 0; }
  }
}
@media (hover: hover) and (pointer: fine) {
  .pf-chip:not([aria-checked='true']):hover { background: var(--color-surface-raised); }
  button.pf-row:hover .pf-row-main { text-decoration: underline; text-underline-offset: 3px; }
}
@media (prefers-reduced-motion: reduce) { .pf-btn, .pf-chip, .pf-switch, .pf-switch::after { transition: none; } }
`;

export const PROFILE_DIALOG_CSS = `
${paintedThemeCss('.pf-dialog')}
.pf-backdrop { position: fixed; inset: 0; z-index: 70; display: flex; align-items: flex-end; justify-content: center; background: color-mix(in srgb, var(--color-shadow) 55%, transparent); }
.pf-dialog { display: flex; width: 100%; max-width: 480px; max-height: 82dvh; flex-direction: column; padding: 22px 20px max(20px, env(safe-area-inset-bottom)); border-radius: 26px 26px 0 0; background: var(--color-bg); color: var(--color-text-primary); }
.pf-dialog h2 { font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 25px; font-weight: 700; line-height: 1.15; }
@media (min-width: 768px) {
  .pf-backdrop { align-items: center; padding: 20px; }
  .pf-dialog { padding: 26px; border-radius: 26px; }
}
`;
