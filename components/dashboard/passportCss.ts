/**
 * Styles of the painted passport.
 *
 * Layout follows the passport's own width (container queries), not the viewport, so
 * it also adapts next to the desktop sidebar:
 *  - narrow (< 760px): one tall page, scene and lesson above the theme's stamps
 *  - wide (≥ 760px): open passport, left page (scene, data, lesson) | right page (theme)
 * Heights flex with the window so that a page fits without scrolling.
 */
export const PASSPORT_CSS = `
.pp-shell {
  container-type: inline-size; width: 100%;
  --pp-paper: var(--color-creme-50);
  --pp-paper-2: var(--color-creme-100);
  --pp-ink: var(--color-tinta-900);
  --pp-ink-soft: color-mix(in srgb, var(--color-tinta-900) 74%, var(--color-creme-100));
  --pp-ink-faint: color-mix(in srgb, var(--color-tinta-900) 60%, var(--color-creme-100));
  --pp-accent: var(--pp-cover);
  --pp-line: var(--color-creme-300);
  --pp-edge: var(--color-creme-300);
  --pp-tint: color-mix(in srgb, var(--color-ocre-400) 17%, transparent);
  --pp-print: color-mix(in srgb, var(--color-ocre-700) 17%, transparent);
}
.dark .pp-shell {
  --pp-paper: color-mix(in srgb, var(--color-jeans-900) 62%, var(--color-tinta-900));
  --pp-paper-2: var(--color-tinta-900);
  --pp-ink: var(--color-creme-50);
  --pp-ink-soft: color-mix(in srgb, var(--color-creme-100) 78%, var(--color-tinta-900));
  --pp-ink-faint: color-mix(in srgb, var(--color-creme-100) 62%, var(--color-tinta-900));
  --pp-accent: var(--color-oliva-300);
  --pp-line: color-mix(in srgb, var(--color-creme-100) 20%, transparent);
  --pp-edge: var(--color-tinta-950);
  --pp-tint: color-mix(in srgb, var(--color-ocre-400) 13%, transparent);
  --pp-print: color-mix(in srgb, var(--color-ocre-400) 11%, transparent);
}
.pp-dim { color: var(--pp-ink-soft); font-weight: 500; }

/* Cover: painted leather, gold rule, and the edges of the other pages under the spread */
.pp-book {
  position: relative; margin: 0 auto; padding: 8px 8px 12px; border-radius: 22px;
  background: linear-gradient(150deg, color-mix(in srgb, var(--pp-cover), var(--color-light) 12%), var(--pp-cover) 40%, var(--pp-cover-deep));
  box-shadow:
    inset 0 0 0 1.5px color-mix(in srgb, var(--color-ocre-400) 45%, transparent),
    0 5px 0 var(--pp-cover-deep),
    0 30px 50px -20px color-mix(in srgb, var(--color-shadow) 75%, transparent);
  transition: transform 260ms cubic-bezier(0.23, 1, 0.32, 1), opacity 260ms ease;
}
.pp-book.is-opening { transform: scale(1.015); opacity: 0.75; }
.pp-spread { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); color: var(--pp-ink); }
.pp-page {
  position: relative; display: flex; flex-direction: column; min-width: 0;
  background: linear-gradient(180deg, var(--pp-paper), var(--pp-paper-2));
}
.pp-left { z-index: 2; border-radius: 15px 15px 0 0; }
.pp-right { border-radius: 0 0 15px 15px; border-top: 2px dashed var(--pp-line); box-shadow: 0 2px 0 var(--pp-edge), 0 4px 0 var(--pp-paper-2), 0 5px 0 var(--pp-edge); }

/* The scene */
.pp-scene {
  position: relative; height: clamp(104px, 15.2dvh, 200px); overflow: hidden; border-radius: 15px 15px 0 0;
  -webkit-mask: linear-gradient(var(--color-preto) 86%, transparent); mask: linear-gradient(var(--color-preto) 86%, transparent);
}
/* Under the strip of controls the painting has no round corners */
.pp-controls + .pp-scene, .pp-controls + * .pp-scene { border-radius: 0; }
.pp-scene-art { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.dark .pp-scene-art { filter: brightness(0.62) saturate(0.9); }
.pp-scene-cast { position: absolute; inset: auto 12px 4px 4px; display: flex; align-items: flex-end; gap: 10px; }
.pp-tuca { flex-shrink: 0; cursor: pointer; border-radius: 24px; transition: transform 160ms cubic-bezier(0.23, 1, 0.32, 1); }
.pp-tuca:active { transform: scale(0.96); }
.pp-tuca .tuca { display: block; width: auto; height: clamp(90px, 13.4dvh, 142px); }
.pp-bubble {
  position: relative; max-width: 230px; margin-bottom: clamp(10px, 2.6dvh, 40px); padding: 9px 13px; border-radius: 16px;
  background: var(--color-creme-50); color: var(--color-tinta-900); font-size: 14px; font-weight: 600; line-height: 1.32;
  box-shadow: 0 3px 10px color-mix(in srgb, var(--color-shadow) 20%, transparent);
  transform-origin: left 70%; animation: pp-bubble-in 240ms cubic-bezier(0.23, 1, 0.32, 1) both;
}
.pp-bubble::after { content: ''; position: absolute; right: 100%; bottom: 14px; border: 7px solid transparent; border-right-color: var(--color-creme-50); border-left-width: 0; }
@keyframes pp-bubble-in { from { opacity: 0; transform: scale(0.94) translateX(-4px); } }

/* A strip above the painting, so nothing covers Tuca; over the painting on the open passport */
.pp-controls { position: relative; z-index: 6; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 4px 6px; }
.pp-controls .pc-btn { height: 44px; background: var(--pp-tint); box-shadow: none; }
.pp-me { display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 0 12px 0 10px; border-radius: 14px; font-size: 14.5px; font-weight: 700; transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1); }
.pp-me:active { transform: scale(0.97); }
.pp-me-photo {
  display: grid; place-items: center; width: 25px; height: 31px; border-radius: 5px; transform: rotate(-3deg);
  font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 14px; color: var(--color-creme-50);
  background: linear-gradient(160deg, var(--pp-cover), var(--pp-cover-deep));
  box-shadow: 0 0 0 2px var(--color-creme-50), 0 0 0 3px var(--color-creme-300);
}

@media (min-width: 768px) { .pp-me { display: none; } }

/* The holder's data, as printed on the first page of a passport */
.pp-data { display: none; }
.pp-data dt { font-size: 12.5px; color: var(--pp-ink-soft); }
.pp-data dd { font-size: 15px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.pp-lesson { display: flex; flex-direction: column; padding: 2px 16px 12px; }
.pp-lesson-text { animation: pp-text-in 220ms cubic-bezier(0.23, 1, 0.32, 1) both; }
@keyframes pp-text-in { from { opacity: 0; transform: translateY(6px); } }
.pp-kind { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; font-size: 14px; font-weight: 700; color: var(--pp-accent); }
.pp-status { padding: 1px 9px; border-radius: 9999px; background: var(--pp-tint); color: var(--pp-ink); font-size: 12.5px; }
.pp-lesson-title { margin-top: 2px; font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 24px; font-weight: 700; line-height: 1.12; letter-spacing: -0.01em; text-wrap: balance; }
.pp-lesson-sub { margin-top: 5px; font-size: 14.5px; line-height: 1.38; color: var(--pp-ink-soft); text-wrap: pretty; }

.pp-actions { display: flex; gap: 10px; margin-top: 10px; }
.pp-cta, .pp-ghost-btn { min-height: 50px; border-radius: 16px; cursor: pointer; font-weight: 700; transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 140ms cubic-bezier(0.23, 1, 0.32, 1), background-color 150ms ease; }
.pp-cta { flex: 1; padding: 0 10px; font-size: 17px; background: var(--color-ocre-400); color: var(--color-tinta-900); box-shadow: 0 4px 0 var(--color-ocre-700); }
.pp-cta:active:not(:disabled) { transform: translateY(4px); box-shadow: 0 0 0 var(--color-ocre-700); }
.pp-cta:disabled { background: var(--pp-tint); color: var(--pp-ink-soft); box-shadow: none; cursor: not-allowed; }
.pp-ghost-btn { display: inline-flex; align-items: center; gap: 7px; flex-shrink: 0; padding: 0 16px; font-size: 15px; color: var(--pp-ink-soft); box-shadow: inset 0 0 0 2px var(--pp-line); }
.pp-ghost-btn:active:not(:disabled) { transform: scale(0.97); }
.pp-ghost-btn:disabled { opacity: 0.5; }

.pp-mrz { display: none; }

/* The theme page */
.pp-right { padding: 6px 8px 8px; overflow: hidden; }
.pp-rosette { position: absolute; left: 50%; top: 54%; width: min(108%, 560px); transform: translate(-50%, -50%); color: var(--pp-print); pointer-events: none; }
.pp-theme-head { position: relative; display: flex; align-items: center; gap: 4px; text-align: center; }
.pp-theme-no { font-size: 13px; font-weight: 700; color: var(--pp-accent); }
.pp-theme-title { font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 19px; font-weight: 700; line-height: 1.12; letter-spacing: -0.01em; text-wrap: balance; }
.pp-nav-btn { display: grid; place-items: center; width: 44px; height: 44px; flex-shrink: 0; border-radius: 9999px; cursor: pointer; background: var(--pp-tint); transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1), background-color 150ms ease; }
.pp-nav-btn:active:not(:disabled) { transform: scale(0.93); }
.pp-nav-btn:disabled { opacity: 0.3; cursor: not-allowed; }

.pp-grid { position: relative; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px 4px; margin-top: 6px; --stamp-w: clamp(54px, 8.6dvh, 84px); }
.pp-slot { display: flex; width: 100%; height: 100%; flex-direction: column; align-items: center; padding: 6px 2px 2px; text-align: center; cursor: pointer; border-radius: 14px; transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1); }
.pp-slot:active { transform: scale(0.96); }
.pp-slot-title { display: -webkit-box; margin-top: 9px; font-size: 12.5px; font-weight: 700; line-height: 1.2; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.pp-slot-kind { display: none; margin-top: 2px; font-size: 13.5px; color: var(--pp-ink-soft); }
.pp-slot-kind.is-next { font-weight: 700; color: var(--pp-accent); }
.pp-open .pp-grid li { animation: pp-stamp-in 300ms cubic-bezier(0.23, 1, 0.32, 1) backwards; animation-delay: calc(120ms + var(--i) * 40ms); }
@keyframes pp-stamp-in { from { opacity: 0; transform: translateY(8px) scale(0.95); } }

.pp-stops { --stamp-w: clamp(54px, 9.2dvh, 78px); position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-evenly; gap: 4px; margin-top: 8px; }
.pp-stop { flex-direction: row; gap: calc(var(--stamp-w) * 0.3); padding: 8px 12px; transition: background-color 150ms ease, transform 140ms cubic-bezier(0.23, 1, 0.32, 1); }
.pp-stop-kind { display: block; font-size: 14px; font-weight: 700; color: var(--pp-accent); }
.pp-stop-title { display: block; font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 19px; font-weight: 700; line-height: 1.2; }
.pp-stop-status { display: block; margin-top: 2px; font-size: 14px; color: var(--pp-ink-soft); }

.pp-foot { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 24px; margin-top: 2px; padding: 0 8px; }
.pp-punched { fill: color-mix(in srgb, var(--color-shadow) 42%, var(--pp-paper-2)); }
.dark .pp-punched { fill: color-mix(in srgb, var(--color-preto) 60%, var(--pp-paper-2)); }
.pp-page-no { font-size: 13px; font-weight: 700; white-space: nowrap; }
.pp-link { padding: 4px 6px; border-radius: 8px; font-size: 14px; font-weight: 700; color: var(--pp-accent); cursor: pointer; text-decoration: underline; text-decoration-color: color-mix(in srgb, currentColor 35%, transparent); text-underline-offset: 3px; white-space: nowrap; }

.pp-cta:focus-visible, .pp-ghost-btn:focus-visible, .pp-nav-btn:focus-visible, .pp-me:focus-visible, .pp-link:focus-visible, .pp-slot:focus-visible, .pp-tuca:focus-visible {
  outline: 3px solid var(--color-ocre-400); outline-offset: 2px;
}
@media (hover: hover) and (pointer: fine) {
  .pp-cta:hover:not(:disabled) { background: color-mix(in srgb, var(--color-ocre-400), var(--color-light) 18%); }
  .pp-ghost-btn:hover:not(:disabled), .pp-stop:hover { background: var(--pp-tint); }
  .pp-nav-btn:hover:not(:disabled) { background: color-mix(in srgb, var(--color-ocre-400) 34%, transparent); }
}

@container (max-width: 479px) { .pp-foot:has(.pp-link) .pp-punched { display: none; } }
@container (min-width: 480px) and (max-width: 759px) {
  .pp-book { max-width: 600px; }
  .pp-lesson { padding: 6px 24px 18px; }
  .pp-right { padding: 12px 16px; }
}
/* Short phones: what is only decoration gives way */
@media (max-height: 700px) {
  @container (max-width: 759px) {
    .pp-lesson-sub { display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; }
    .pp-bubble { font-size: 13px; padding: 6px 10px; margin-bottom: 8px; }
    .pp-lesson { padding-bottom: 10px; }
    .pp-lesson-title { font-size: 21px; }
    .pp-actions { margin-top: 8px; }
    .pp-slot-title { -webkit-line-clamp: 1; word-break: break-all; margin-top: 7px; }
    .pp-grid { gap: 2px 4px; margin-top: 4px; }
    .pp-foot:not(:has(.pp-link)) { display: none; }
  }
}

@container (min-width: 760px) {
  .pp-book { padding: 11px 11px 15px; border-radius: 24px; }
  .pp-spread { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); min-height: min(720px, 100dvh - 84px); perspective: 2200px; }
  .pp-page { box-shadow: 0 2px 0 var(--pp-edge), 0 4px 0 var(--pp-paper-2), 0 5px 0 var(--pp-edge); }
  .pp-left { border-radius: 15px 4px 4px 15px; }
  .pp-right { border-radius: 4px 15px 15px 4px; border-top: 0; padding: 22px 26px 16px; }
  /* Fold shadow and the thread that sews the pages */
  .pp-left::after, .pp-right::before { content: ''; position: absolute; top: 0; bottom: 0; width: 34px; pointer-events: none; }
  .pp-left::after { right: 0; border-radius: 0 4px 4px 0; background: linear-gradient(270deg, color-mix(in srgb, var(--color-shadow) 26%, transparent), transparent); }
  .pp-right::before { left: 0; border-radius: 4px 0 0 4px; background: linear-gradient(90deg, color-mix(in srgb, var(--color-shadow) 20%, transparent), transparent); }
  .pp-spread::after {
    content: ''; position: absolute; z-index: 3; top: 26px; bottom: 26px; left: calc(50% - 1px); width: 2px; pointer-events: none;
    background: repeating-linear-gradient(180deg, var(--color-creme-200) 0 13px, transparent 13px 24px); opacity: 0.75;
  }

  .pp-scene { flex: 1 1 0; height: auto; min-height: 170px; }
  .pp-scene, .pp-controls + .pp-scene, .pp-controls + * .pp-scene { border-radius: 15px 0 0 0; }
  .pp-scene-cast { inset: auto 26px 6px 18px; gap: 14px; }
  .pp-tuca .tuca { height: clamp(120px, 24dvh, 214px); }
  .pp-bubble { max-width: 240px; margin-bottom: clamp(26px, 9dvh, 96px); font-size: 15px; padding: 11px 15px; }
  .pp-controls { position: absolute; inset: 14px 16px auto; padding: 0; }
  .pp-controls .pc-btn { height: 52px; background: var(--pp-paper); box-shadow: 0 3px 0 var(--pp-edge), 0 8px 18px -8px color-mix(in srgb, var(--color-shadow) 50%, transparent); }

  .pp-data { display: grid; grid-template-columns: 1fr 1fr auto; gap: 16px; margin: 4px 30px 0; padding-bottom: 11px; border-bottom: 1.5px solid var(--pp-line); }
  .pp-lesson { padding: 14px 30px 0; }
  .pp-kind { font-size: 15px; }
  .pp-lesson-title { font-size: 29px; }
  .pp-lesson-text { min-height: 104px; }
  .pp-lesson-sub { font-size: 16px; }
  .pp-actions { margin-top: 14px; }
  .pp-cta, .pp-ghost-btn { min-height: 54px; }
  .pp-mrz {
    display: block; margin: 20px 30px 14px; font-family: ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace;
    font-size: clamp(11px, 1.34cqi, 15px); line-height: 1.45; letter-spacing: 0.1em; color: var(--pp-ink-faint); overflow: hidden; white-space: nowrap;
  }

  .pp-theme-no { font-size: 15px; }
  .pp-theme-title { font-size: clamp(23px, 2.7cqi, 30px); }
  .pp-grid { flex: 1; align-content: space-evenly; gap: 6px 8px; --stamp-w: clamp(78px, 14.2dvh, 128px); }
  .pp-stops { --stamp-w: clamp(78px, 15.5dvh, 138px); }
  .pp-stop-title { font-size: 22px; }
  .pp-stop-kind, .pp-stop-status { font-size: 15px; }
  .pp-slot-title { font-size: 15px; margin-top: 12px; }
  .pp-slot-kind { display: block; }
  .pp-foot { padding: 0 2px; }
  .pp-page-no { font-size: 14px; }
}
@media (max-height: 700px) {
  @container (min-width: 760px) {
    .pp-mrz { margin-top: 12px; }
    .pp-lesson-text { min-height: 88px; }
    .pp-slot-title { margin-top: 9px; font-size: 14px; }
    .pp-slot-kind { font-size: 12.5px; margin-top: 0; }
  }
}

/* Page-turn motion
 * Open passport: a paper leaf turns over the spine, right to left for "next" and
 * left to right for "prev". One page: the sheet swings in from its edge.
 */
@keyframes pp-in-open { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.pp-open { animation: pp-in-open 320ms cubic-bezier(0.23, 1, 0.32, 1) backwards; }

@keyframes pp-swing-next {
  0% { opacity: 0.7; transform: perspective(1400px) rotateY(-28deg) translateX(24px); }
  100% { opacity: 1; transform: none; }
}
@keyframes pp-swing-prev {
  0% { opacity: 0.7; transform: perspective(1400px) rotateY(28deg) translateX(-24px); }
  100% { opacity: 1; transform: none; }
}
.pp-flip-next { transform-origin: left center; animation: pp-swing-next 480ms cubic-bezier(0.22, 1, 0.36, 1) backwards; }
.pp-flip-prev { transform-origin: right center; animation: pp-swing-prev 480ms cubic-bezier(0.22, 1, 0.36, 1) backwards; }

.pp-leaf, .pp-under { display: none; }
@container (min-width: 760px) {
  .pp-flip-next, .pp-flip-prev { animation: none; transform: none; }
  .pp-leaf {
    display: block; position: absolute; z-index: 5; top: 0; bottom: 0; left: 50%; width: 50%;
    transform-origin: left center; transform-style: preserve-3d; pointer-events: none;
  }
  .pp-under {
    display: flex; position: absolute; z-index: 4; top: 0; bottom: 0; left: 50%; width: 50%; pointer-events: none;
    animation: pp-under-hide 650ms linear both;
  }
  .pp-leaf-face { display: flex; position: absolute; inset: 0; overflow: hidden; border-radius: 4px 15px 15px 4px; }
  .pp-leaf-back { transform: rotateY(180deg); border-radius: 15px 4px 4px 15px; }
  .pp-leaf-face > .pp-page, .pp-under > .pp-page { flex: 1; }
  .pp-leaf-face *, .pp-under * { animation: none !important; }
  .pp-leaf-face::after {
    /* shading that deepens while the leaf is lifted */
    content: ''; position: absolute; inset: 0; z-index: 7; pointer-events: none;
    background: linear-gradient(90deg, color-mix(in srgb, var(--color-shadow) 22%, transparent) 0%, color-mix(in srgb, var(--color-shadow) 4%, transparent) 30%, color-mix(in srgb, var(--color-light) 10%, transparent) 75%, color-mix(in srgb, var(--color-shadow) 6%, transparent) 100%);
    animation: pp-leaf-shade 650ms ease-in-out both;
  }
  .pp-leaf-next { animation: pp-leaf-turn-next 650ms linear both; }
  .pp-leaf-prev { animation: pp-leaf-turn-prev 650ms linear both; }
  /* Chromium culls these faces unreliably with backface-visibility (layered stamps
     leak through mirrored, the back face vanishes), so instead each
     face is switched on or off exactly when the leaf is edge-on (50%). */
  .pp-leaf-front { animation: pp-face-first 650ms linear both; }
  .pp-leaf-back { animation: pp-face-second 650ms linear both; }
  .pp-leaf-prev .pp-leaf-front { animation-name: pp-face-second; }
  .pp-leaf-prev .pp-leaf-back { animation-name: pp-face-first; }
}
/* Eased by hand so the leaf is edge-on (±90deg) at exactly 50%. */
@keyframes pp-leaf-turn-next {
  0% { transform: rotateY(0deg); opacity: 1; }
  15% { transform: rotateY(-12deg); }
  32% { transform: rotateY(-45deg); }
  50% { transform: rotateY(-90deg); }
  68% { transform: rotateY(-135deg); }
  85% { transform: rotateY(-168deg); }
  96% { transform: rotateY(-179deg); opacity: 1; }
  100% { transform: rotateY(-180deg); opacity: 0; }
}
@keyframes pp-leaf-turn-prev {
  0% { transform: rotateY(-180deg); opacity: 1; }
  15% { transform: rotateY(-168deg); }
  32% { transform: rotateY(-135deg); }
  50% { transform: rotateY(-90deg); }
  68% { transform: rotateY(-45deg); }
  85% { transform: rotateY(-12deg); }
  96% { transform: rotateY(-1deg); opacity: 1; }
  100% { transform: rotateY(0deg); opacity: 0; }
}
@keyframes pp-face-first { 0%, 49.9% { visibility: visible; } 50%, 100% { visibility: hidden; } }
@keyframes pp-face-second { 0%, 49.9% { visibility: hidden; } 50%, 100% { visibility: visible; } }
@keyframes pp-leaf-shade { 0%, 100% { opacity: 0; } 50% { opacity: 1; } }
/* The old page under the landing side disappears once the leaf covers it. */
@keyframes pp-under-hide { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }

@media (prefers-reduced-motion: reduce) {
  .pp-open, .pp-flip-next, .pp-flip-prev, .pp-bubble, .pp-lesson-text, .pp-open .pp-grid li { animation-name: fade-in; }
  .pp-leaf, .pp-under { display: none !important; }
  .pp-book, .pp-slot, .pp-cta, .pp-ghost-btn, .pp-nav-btn, .pp-me, .pp-tuca { transition: none; }
}
`;
