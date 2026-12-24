import { paintedThemeCss } from '@/components/ui/paintedTheme';

/** The sign-in and sign-up sheets: cream paper with Tuca looking over the top edge. */
export const AUTH_CSS = `
${paintedThemeCss('.au-sheet')}
.au-backdrop { position: fixed; inset: 0; z-index: 110; display: flex; align-items: flex-end; justify-content: center; background: color-mix(in srgb, var(--color-shadow) 58%, transparent); }
.au-dialog { position: relative; display: flex; width: 100%; max-width: 460px; max-height: 100dvh; flex-direction: column; padding-top: 82px; animation: au-rise 340ms cubic-bezier(0.32, 0.72, 0, 1) both; }
.au-tuca { position: absolute; top: 4px; left: 50%; transform: translateX(-50%); }
.au-tuca .tuca { display: block; width: auto; height: 108px; }
.au-sheet { position: relative; min-height: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; padding: 22px 22px max(18px, env(safe-area-inset-bottom)); border-radius: 26px 26px 0 0; background: var(--color-bg); color: var(--color-text-primary); }
.au-sheet::-webkit-scrollbar { display: none; }
.au-close { position: absolute; top: 90px; right: 8px; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 9999px; cursor: pointer; color: var(--color-tinta-900); transition: background-color 150ms ease; }
.dark .au-close { color: var(--color-creme-50); }

.au-title { padding: 0 24px; text-align: center; font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 26px; font-weight: 700; line-height: 1.12; letter-spacing: -0.018em; text-wrap: balance; }
.au-lead { margin-top: 5px; text-align: center; font-size: 15.5px; line-height: 1.4; color: var(--color-text-secondary); text-wrap: balance; }
.au-google { display: flex; width: 100%; min-height: 50px; align-items: center; justify-content: center; gap: 11px; margin-top: 16px; border-radius: 15px; cursor: pointer; font-size: 16px; font-weight: 700; background: var(--color-surface); box-shadow: inset 0 0 0 1.5px var(--color-border-strong), 0 3px 0 var(--color-border-strong); transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 140ms cubic-bezier(0.23, 1, 0.32, 1); }
.au-google:active:not(:disabled) { transform: translateY(3px); box-shadow: inset 0 0 0 1.5px var(--color-border-strong); }
.au-divider { display: flex; align-items: center; gap: 12px; margin: 15px 0 10px; font-size: 14px; color: var(--color-text-muted); }
.au-divider::before, .au-divider::after { content: ''; height: 1.5px; flex: 1; background: var(--color-border); }
.au-form { display: flex; flex-direction: column; gap: 11px; }
.au-form [role='alert']:empty { display: none; }
.au-error { display: flex; align-items: flex-start; gap: 9px; padding: 10px 13px; border-radius: 13px; font-size: 15px; font-weight: 600; line-height: 1.35; background: var(--color-error-bg); color: var(--color-error); }
.au-error svg { flex-shrink: 0; margin-top: 2px; }
.au-submit { display: flex; width: 100%; min-height: 54px; align-items: center; justify-content: center; gap: 10px; margin-top: 5px; border-radius: 16px; cursor: pointer; font-size: 17px; font-weight: 700; background: var(--color-ocre-400); color: var(--color-tinta-900); box-shadow: 0 4px 0 var(--color-ocre-700); transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 140ms cubic-bezier(0.23, 1, 0.32, 1), background-color 150ms ease; }
.au-submit:active:not(:disabled) { transform: translateY(4px); box-shadow: 0 0 0 var(--color-ocre-700); }
.au-google:disabled, .au-submit:disabled { opacity: 0.65; cursor: wait; }
.au-spin { width: 18px; height: 18px; border-radius: 9999px; border: 2.5px solid currentColor; border-top-color: transparent; animation: spin 800ms linear infinite; }
.au-foot { margin-top: 12px; text-align: center; font-size: 15.5px; color: var(--color-text-secondary); }
.au-foot button { min-height: 44px; padding: 0 4px; cursor: pointer; border-radius: 8px; font-weight: 700; color: var(--color-text-primary); text-decoration: underline; text-decoration-color: var(--color-ocre-400); text-decoration-thickness: 2.5px; text-underline-offset: 4px; }

.au-checks { display: flex; flex-wrap: wrap; gap: 3px 14px; font-size: 14px; line-height: 1.4; color: var(--color-text-muted); }
.au-checks li { display: flex; align-items: center; gap: 6px; transition: color 160ms ease; }
.au-checks .au-tick { display: grid; place-items: center; width: 16px; height: 16px; border-radius: 9999px; box-shadow: inset 0 0 0 1.5px var(--color-border-strong); color: var(--color-bg); transition: background-color 160ms ease; }
.au-checks .au-tick svg { opacity: 0; transform: scale(0.6); transition: transform 180ms cubic-bezier(0.23, 1, 0.32, 1), opacity 120ms ease; }
.au-checks li[data-ok='true'] { color: var(--color-success); font-weight: 600; }
.au-checks li[data-ok='true'] .au-tick { background: var(--color-success); box-shadow: none; }
.au-checks li[data-ok='true'] .au-tick svg { opacity: 1; transform: none; }

.au-dialog button:focus-visible { outline: 3px solid var(--color-ocre-400); outline-offset: 2px; }
.au-submit:focus-visible { outline-color: var(--color-text-primary); }
@media (hover: hover) and (pointer: fine) {
  .au-close:hover { background: color-mix(in srgb, currentColor 10%, transparent); }
  .au-submit:hover:not(:disabled) { background: color-mix(in srgb, var(--color-ocre-400), var(--color-light) 18%); }
}
@keyframes au-rise { from { opacity: 0; transform: translateY(48px); } }
@media (min-width: 640px) {
  .au-backdrop { align-items: center; padding: 12px; }
  .au-dialog { max-height: calc(100dvh - 24px); }
  .au-sheet { padding: 26px 34px 20px; border-radius: 26px; }
  .au-title { font-size: 31px; }
}
/* Short screens: Tuca steps aside so the form fits */
@media (max-height: 740px) {
  .au-dialog { padding-top: 44px; }
  .au-tuca .tuca { height: 66px; }
  .au-close { top: 50px; }
  .au-sheet { padding-top: 14px; padding-bottom: 6px; }
  .au-title { font-size: 23px; }
  .au-form { gap: 7px; }
  .au-foot { margin-top: 5px; }
  .au-lead { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .au-dialog { animation-name: fade-in; }
  .au-google, .au-submit, .au-checks * { transition: none; }
}
`;
