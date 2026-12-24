/**
 * The public page. The painting fills one screen: wide on landscape, a taller one on
 * portrait. At night the same painting goes under a denim wash.
 */
export const LANDING_CSS = `
.ld { --ld-ink: var(--color-tinta-900); position: relative; isolation: isolate; display: flex; height: 100dvh; min-height: 520px; flex-direction: column; overflow: hidden; background: var(--color-creme-100); color: var(--ld-ink); }
.dark .ld { --ld-ink: var(--color-creme-50); }
.ld-art { position: absolute; inset: 0; z-index: -2; width: 100%; height: 100%; object-fit: cover; object-position: 50% 45%; user-select: none; }
.dark .ld::before { content: ''; position: absolute; inset: 0; z-index: -1; background: linear-gradient(var(--color-jeans-900), var(--color-jeans-500) 58%, color-mix(in srgb, var(--color-jeans-500), var(--color-jeans-300))); mix-blend-mode: multiply; }

.ld-top { display: flex; align-items: center; justify-content: center; padding: max(12px, env(safe-area-inset-top)) 18px 0; }
.ld-brand { display: flex; align-items: center; gap: 9px; font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 23px; font-weight: 700; letter-spacing: -0.015em; }

.ld-main { position: relative; display: flex; min-height: 0; flex: 1; flex-direction: column; align-items: center; padding: 0 20px max(18px, env(safe-area-inset-bottom)); }
.ld-copy { margin-top: clamp(10px, 2.6dvh, 30px); text-align: center; }
.ld-copy h1 { max-width: 11.5em; margin-inline: auto; font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: clamp(29px, min(9.4vw, 4.7dvh), 60px); font-weight: 700; line-height: 1.04; letter-spacing: -0.025em; text-wrap: balance; }
.ld-copy p { max-width: 34em; margin: 10px auto 0; font-size: clamp(16px, 2.1dvh, 20px); line-height: 1.4; text-wrap: balance; }
.ld-actions { order: 3; display: flex; width: 100%; max-width: 420px; gap: 10px; }
.ld-btn { min-height: 56px; padding: 0 22px; border-radius: 17px; cursor: pointer; font-size: 18px; font-weight: 700; white-space: nowrap; background: var(--color-creme-50); color: var(--color-tinta-900); box-shadow: 0 5px 0 var(--color-creme-300), inset 0 0 0 1.5px var(--color-creme-300); transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 140ms cubic-bezier(0.23, 1, 0.32, 1), background-color 150ms ease; }
.ld-btn.is-main { flex: 1; padding: 0 16px; background: var(--color-ocre-400); box-shadow: 0 5px 0 var(--color-ocre-700); }
.ld-btn:active { transform: translateY(5px); box-shadow: 0 0 0 var(--color-creme-300), inset 0 0 0 1.5px var(--color-creme-300); }
.ld-btn.is-main:active { box-shadow: 0 0 0 var(--color-ocre-700); }

.ld-cast { order: 2; display: flex; width: 100%; max-width: 420px; align-items: flex-end; margin-top: auto; padding-bottom: 14px; }
.ld-tuca { flex-shrink: 0; border-radius: 28px; cursor: pointer; transition: transform 160ms cubic-bezier(0.23, 1, 0.32, 1); }
.ld-tuca:active { transform: scale(0.97); }
.ld-tuca .tuca { display: block; width: auto; height: clamp(150px, 30dvh, 300px); }
.ld-bubble { position: relative; max-width: 215px; margin: 0 0 clamp(60px, 15dvh, 150px) -4px; padding: 10px 13px 11px; border-radius: 18px; background: var(--color-creme-50); color: var(--color-tinta-900); font-size: 15px; line-height: 1.32; box-shadow: 0 10px 22px -12px color-mix(in srgb, var(--color-shadow) 60%, transparent); transform-origin: left 75%; animation: ld-bubble-in 260ms cubic-bezier(0.23, 1, 0.32, 1) both; }
.ld-bubble::after { content: ''; position: absolute; right: 100%; bottom: 18px; border: 9px solid transparent; border-right-color: var(--color-creme-50); border-left-width: 0; }
.ld-bubble b { display: block; margin-bottom: 1px; font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 21px; font-weight: 700; line-height: 1.15; letter-spacing: -0.01em; }
.ld-bubble span { display: block; text-wrap: balance; }

/* One arrival, then only Tuca moves */
.ld-tuca .tuca { animation: ld-arrive 620ms cubic-bezier(0.23, 1, 0.32, 1) 120ms both; }
@keyframes ld-arrive { from { opacity: 0; transform: translateX(-46px) rotate(-4deg); } }
@keyframes ld-bubble-in { from { opacity: 0; transform: scale(0.94) translateX(-6px); } }

.ld :is(.ld-btn, .ld-tuca):focus-visible { outline: 3px solid var(--color-jeans-700); outline-offset: 3px; }
.dark .ld :is(.ld-btn, .ld-tuca):focus-visible { outline-color: var(--color-ocre-200); }
@media (hover: hover) and (pointer: fine) {
  .ld-btn:hover { background: var(--color-branco); }
  .ld-btn.is-main:hover { background: color-mix(in srgb, var(--color-ocre-400), var(--color-light) 18%); }
}

/* Landscape: the words stand in the sky between the two towers, Tuca on the terrace */
@media (orientation: landscape) {
  .ld-art { object-position: 50% 100%; }
  .ld-top { padding: 22px clamp(24px, 4vw, 60px) 0; }
  .ld-brand { font-size: 27px; }
  .ld-main { padding: 0; }
  .ld-copy { margin-top: clamp(0px, 1.2dvh, 16px); }
  .ld-copy h1 { font-size: clamp(30px, min(4.5vw, 7.6dvh), 82px); }
  .ld-copy p { max-width: 31em; margin-top: 1.7dvh; font-size: clamp(16px, 2.3dvh, 22px); }
  .ld-actions { order: 0; width: auto; max-width: none; gap: 14px; margin-top: clamp(14px, 3dvh, 32px); }
  .ld-btn, .ld-btn.is-main { padding: 0 30px; }
  .ld-cast { position: absolute; bottom: 3dvh; left: 29%; width: auto; max-width: none; padding: 0; }
  .ld-tuca .tuca { height: 43dvh; }
  .ld-bubble { max-width: 270px; margin-bottom: 15dvh; padding: 14px 20px 16px; font-size: 16.5px; }
  .ld-bubble b { font-size: 28px; }
}
@media (orientation: portrait) and (min-width: 600px) {
  .ld-cast { max-width: 560px; }
  .ld-copy h1 { font-size: clamp(40px, 7.4vw, 66px); }
  .ld-copy p { font-size: 21px; }
  .ld-bubble { max-width: 270px; font-size: 17px; }
  .ld-bubble b { font-size: 28px; }
}
/* Phones on their side */
@media (orientation: landscape) and (max-height: 520px) {
  .ld { min-height: 0; }
  .ld-top { padding-top: 10px; }
  .ld-copy { margin-top: 0; }
  .ld-actions { margin-top: 10px; }
  .ld-btn { min-height: 46px; }
  .ld-cast { left: 5%; }
  .ld-bubble { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .ld-bubble, .ld-tuca .tuca { animation-name: fade-in; }
  .ld-tuca, .ld-btn { transition: none; }
}
`;
