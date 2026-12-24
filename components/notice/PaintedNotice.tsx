import type { ReactNode } from 'react';
import { LANDING_CSS } from '@/components/landing/landingCss';
import { Tuca, type TucaExpression, type TucaMotion } from '@/components/mascot/Tuca';
import { Logo } from '@/components/ui/Logo';
import type { TucaAccessory } from '@/lib/tucaAcessorios';

type PaintedNoticeProps = {
  /** Painting behind it all: one for wide screens and one for upright phones. */
  art: { wide: string; tall: string };
  /** `ground`: the painting sits at the bottom and its sky goes up behind the words. */
  artPosition?: 'full' | 'ground';
  title: string;
  text: string;
  /** Buttons or links, with the classes `ld-btn` and `ld-btn is-main`. */
  actions: ReactNode;
  tuca: { expression: TucaExpression; motion: TucaMotion; accessory?: TucaAccessory };
  /** What Tuca says. */
  line: string;
  /** Objects standing next to Tuca. */
  props: ReactNode;
};

/** One painted screen with a message and Tuca in the scene, in the look of the public page. */
export function PaintedNotice({ art, artPosition = 'full', title, text, actions, tuca, line, props }: PaintedNoticeProps) {
  return (
    <div className={`ld pn is-${artPosition}`}>
      <style dangerouslySetInnerHTML={{ __html: LANDING_CSS + NOTICE_CSS }} />
      <picture>
        <source media="(orientation: portrait)" srcSet={art.tall} />
        <img className="ld-art" src={art.wide} alt="" fetchPriority="high" draggable={false} />
      </picture>

      <header className="ld-top">
        <p className="ld-brand">
          <Logo size={44} alt="" />
          Verbalize
        </p>
      </header>

      <main id="main-content" className="ld-main">
        <div className="ld-copy">
          <h1>{title}</h1>
          <p>{text}</p>
        </div>
        <div className="ld-actions">{actions}</div>
        <div className="ld-cast">
          <div className="ld-tuca">
            <Tuca {...tuca} />
          </div>
          <div className="pn-side">
            <p className="ld-bubble">{line}</p>
            <div className="pn-props">{props}</div>
          </div>
        </div>
      </main>
    </div>
  );
}

const NOTICE_CSS = `
.pn .ld-tuca { cursor: default; }
.pn .ld-tuca:active { transform: none; }
.pn .ld-btn { display: inline-flex; align-items: center; justify-content: center; text-align: center; }
.pn .ld-btn:disabled { cursor: wait; opacity: 0.75; }
.pn .ld-actions { flex-wrap: wrap; justify-content: center; }
.pn-side { display: flex; min-width: 0; flex-direction: column; align-items: flex-start; }
.pn .ld-bubble { margin: 0 0 clamp(6px, 1.6dvh, 18px) -4px; font-weight: 600; text-wrap: balance; }
.pn .ld-bubble::after { bottom: 40%; }
.pn-props { position: relative; display: flex; align-items: flex-end; margin-left: -10px; }
.pn-props img { display: block; width: auto; user-select: none; }

/* The road works */
.pn-barrier { height: clamp(76px, 14dvh, 200px); }
.pn-cone { height: clamp(70px, 13dvh, 180px); margin: 0 0 -8px -26px; }
.pn-cone.is-small { height: clamp(52px, 9.5dvh, 130px); margin: 0 -18px -12px 0; z-index: 1; }

/* The signpost: what is written on it is text, over a blank painted board */
.pn-sign { position: relative; margin: 0 0 -6px 18px; }
.pn-sign img { height: clamp(120px, 23dvh, 270px); }
.pn-sign b { position: absolute; top: 38.6%; left: 50%; transform: translate(-50%, -50%); font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: clamp(27px, 5.2dvh, 60px); line-height: 1; letter-spacing: -0.02em; color: var(--color-tinta-900); }

/* A painting with little sky: it goes to the bottom and melts into the paper above */
.pn.is-ground .ld-art { inset: auto 0 0; height: 69%; object-position: 50% 100%; -webkit-mask-image: linear-gradient(transparent, var(--color-preto) 26%); mask-image: linear-gradient(transparent, var(--color-preto) 26%); }

/* Upright phones: Tuca speaks over the scene, so the objects get the room beside him */
@media (orientation: portrait) and (max-width: 599px) {
  .pn .ld-cast { position: relative; }
  .pn .ld-tuca .tuca { height: clamp(140px, 26dvh, 230px); }
  .pn .ld-bubble { position: absolute; right: 0; bottom: 100%; max-width: 262px; margin: 0; transform-origin: 20% 100%; }
  .pn .ld-bubble::after { top: 100%; right: auto; bottom: auto; left: 34px; border: 9px solid transparent; border-top-color: var(--color-creme-50); border-bottom-width: 0; }
  .pn-barrier { height: clamp(64px, 11dvh, 96px); }
  .pn-cone:not(.is-small) { display: none; }
  .pn-sign { margin-left: 22px; }
  .pn-sign img { height: clamp(110px, 19dvh, 170px); }
  .pn-sign b { font-size: clamp(25px, 4.3dvh, 38px); }
  .pn .ld-btn { padding: 0 16px; font-size: clamp(16px, 4.5vw, 18px); }
}
@media (orientation: landscape) {
  .pn .ld-cast { bottom: 2.5dvh; left: 50%; transform: translateX(-50%); }
  .pn .ld-tuca .tuca { height: 42dvh; }
  .pn .ld-bubble { max-width: 300px; padding: 12px 18px 13px; }
}
@media (orientation: landscape) and (max-height: 520px) {
  .pn.is-ground .ld-art { height: 60%; }
  .pn .ld-copy h1 { max-width: none; font-size: 26px; }
  .pn .ld-copy p { margin-top: 4px; font-size: 15px; }
}
`;
