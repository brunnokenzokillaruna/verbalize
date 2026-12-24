'use client';

import { useId, useSyncExternalStore, type CSSProperties } from 'react';
import { useTheme } from '@/components/ThemeProvider';
import { accessoryForDate, type TucaAccessory } from '@/lib/tucaAcessorios';

/**
 * Tuca, o tucano mascote do Verbalize, em estilo de pintura.
 *
 * O desenho é uma folha de peças (public/mascote/pintura/tuca-*.webp) montada aqui:
 * cada expressão troca só o rosto e cada movimento gira só a parte que mexe.
 * Há uma folha para o tema claro e outra, com o azul mais aberto, para o escuro.
 */

export type TucaExpression =
  | 'feliz'
  /** Olho sorrindo, bico bem aberto. */
  | 'animado'
  | 'pensativo'
  | 'quase'
  | 'surpreso'
  /** Pisca o olho de tempos em tempos. Sem movimento, fica com o olho piscado. */
  | 'piscadinha';

export type TucaMotion =
  /** Respira, pisca e abana a cauda. */
  | 'parado'
  /** Abre e fecha o bico, como quem fala. */
  | 'falar'
  /** Pula com as asas abertas. */
  | 'comemorar'
  /** Acena com a asa do celular. */
  | 'acenar'
  /** Inclina a cabeça devagar, olhando para cima. */
  | 'pensar'
  /** Balança a cabeça uma vez, sem graça. */
  | 'errar'
  /** Nenhum movimento. */
  | 'nenhum';

type TucaProps = {
  expression?: TucaExpression;
  motion?: TucaMotion;
  /** `corpo`: o personagem inteiro. `cabeca`: só cabeça e cachecol, para avatar e tamanhos pequenos. */
  variant?: 'corpo' | 'cabeca';
  /** `auto` usa o acessório da data (Natal, festa junina...). `null` deixa sem nada. */
  accessory?: TucaAccessory | 'auto' | null;
  /** Largura em px. A altura segue a proporção do desenho. */
  size?: number;
  className?: string;
  style?: CSSProperties;
  /** Nome acessível. Vazio (padrão) deixa o desenho decorativo. */
  alt?: string;
};

const DIR = '/mascote/pintura';
const SHEET = { width: 1000, height: 1526 } as const;

/** Cada peça: posição no desenho (x, y), tamanho e posição na folha. */
const PARTS = {
  cabeca: [210, 88, 610, 496, 0, 0],
  corpo: [178, 488, 473, 382, 0, 500],
  'bico-superior': [524, 137, 397, 253, 0, 886],
  mandibula: [549, 339, 312, 160, 332, 1143],
  'bico-fechado': [551, 294, 328, 168, 0, 1143],
  'asa-d': [597, 539, 213, 229, 739, 886],
  'asa-e': [263, 542, 148, 272, 477, 500],
  cachecol: [315, 472, 334, 237, 401, 886],
  cauda: [124, 787, 270, 142, 0, 1315],
  pernas: [356, 835, 281, 124, 274, 1315],
  'fala-interior': [552, 277, 251, 118, 559, 1315],
  'fala-lingua': [592, 324, 163, 65, 0, 1461],
  lingua: [591, 357, 167, 53, 167, 1461],
  palpebra: [402, 193, 157, 157, 648, 1143],
  pupila: [455, 231, 81, 81, 814, 1315],
  sorriso: [510, 366, 48, 43, 338, 1461],
} as const;

/** Acessórios já na posição da cabeça: x, y, largura e altura. */
const ACCESSORIES: Record<TucaAccessory, readonly [number, number, number, number]> = {
  natal: [206, -50, 370, 243],
  festa: [358, -89, 177, 232],
  junina: [235, -32, 422, 222],
  boina: [243, -30, 368, 231],
  capelo: [232, -39, 439, 273],
  bruxa: [254, -92, 391, 281],
  /** Capacete de obra. O colete vem junto: ver VEST. */
  obra: [325, -19, 309, 181],
};

/** Colete de obra: fica sobre o peito e por baixo da asa e do cachecol. */
const VEST = [322, 545, 337, 286] as const;

type Face = {
  beak: 'aberto' | 'fechado';
  /** Giro do bico inferior, em graus. */
  jaw: number;
  tongue: boolean;
  smile: boolean;
  /** Sobrancelha: deslocamento x, y e giro. */
  brow: readonly [number, number, number];
  eye: 'aberto' | 'sorrindo' | 'piscando';
  /** Pupila: deslocamento x, y e escala. */
  pupil: readonly [number, number, number];
  /** Pálpebra parada sobre o olho: deslocamento y e giro. */
  lid?: readonly [number, number];
  drop?: boolean;
};

const FACES: Record<TucaExpression, Face> = {
  feliz: { beak: 'aberto', jaw: 0, tongue: true, smile: true, brow: [0, 0, 0], eye: 'aberto', pupil: [0, 0, 1] },
  animado: { beak: 'aberto', jaw: 8, tongue: true, smile: true, brow: [0, -12, 0], eye: 'sorrindo', pupil: [0, 0, 1] },
  pensativo: { beak: 'fechado', jaw: 0, tongue: false, smile: false, brow: [-4, -12, -7], eye: 'aberto', pupil: [-26, -24, 0.96] },
  quase: { beak: 'fechado', jaw: 4.5, tongue: false, smile: false, brow: [-2, 4, -17], eye: 'aberto', pupil: [-10, 15, 0.95], lid: [-108, -13], drop: true },
  surpreso: { beak: 'aberto', jaw: 11, tongue: false, smile: false, brow: [0, -24, 0], eye: 'aberto', pupil: [-14, -4, 0.68] },
  piscadinha: { beak: 'aberto', jaw: 0, tongue: true, smile: true, brow: [0, 0, 0], eye: 'piscando', pupil: [0, 0, 1] },
};

const INK = '#20243c';
const CREAM = '#f3dfbd';

/** x e largura da área visível; o topo sobe para caber o chapéu ou o balão. */
const FRAME = {
  corpo: { x: 90, width: 860, top: 50, bottom: 980 },
  cabeca: { x: 190, width: 750, top: 70, bottom: 710 },
} as const;
const HAT_TOP = -100;

/** Círculos da nuvem de pensamento (cx, cy, r). */
const CLOUD: ReadonlyArray<readonly [number, number, number]> = [
  [430, -32, 41],
  [490, -78, 52],
  [565, -92, 56],
  [640, -70, 50],
  [686, -22, 41],
  [640, 14, 45],
  [565, 26, 49],
  [486, 16, 45],
];

const noopSubscribe = () => () => {};
const todayAccessory = () => accessoryForDate(new Date());
const noAccessory = () => null;

export function Tuca({
  expression = 'feliz',
  motion = 'parado',
  variant = 'corpo',
  accessory = 'auto',
  size = 160,
  className = '',
  style,
  alt = '',
}: TucaProps) {
  const uid = useId().replace(/:/g, '');
  const { theme } = useTheme();
  // No servidor a data do aluno é desconhecida: o acessório entra depois da hidratação.
  const seasonal = useSyncExternalStore(noopSubscribe, todayAccessory, noAccessory);
  const hat = accessory === 'auto' ? seasonal : accessory;

  const face = FACES[expression];
  const full = variant === 'corpo';
  const thinking = motion === 'pensar';
  const talking = motion === 'falar';

  const frame = FRAME[variant];
  const cloudLift = hat ? -128 : 0;
  const top = thinking ? -230 + cloudLift : hat ? HAT_TOP : frame.top;
  // Com chapéu o quadro cresce para cima, mas o tamanho na tela continua o mesmo.
  const layoutTop = thinking ? top : frame.top;

  const eyeClip = `tuca-olho-${uid}`;
  const bustClip = `tuca-busto-${uid}`;
  const sheet = `${DIR}/tuca-${theme === 'dark' ? 'escuro' : 'claro'}.webp`;

  const part = (name: keyof typeof PARTS) => {
    const [x, y, w, h, sx, sy] = PARTS[name];
    return (
      <svg x={x} y={y} width={w} height={h} viewBox={`${sx} ${sy} ${w} ${h}`}>
        <image href={sheet} width={SHEET.width} height={SHEET.height} />
      </svg>
    );
  };

  const vest = hat === 'obra' && (
    <image href={`${DIR}/acessorio-colete.webp`} x={VEST[0]} y={VEST[1]} width={VEST[2]} height={VEST[3]} />
  );

  return (
    <svg
      viewBox={`${frame.x} ${top} ${frame.width} ${frame.bottom - top}`}
      preserveAspectRatio="xMidYMax meet"
      width={size}
      height={(size * (frame.bottom - layoutTop)) / frame.width}
      // O pulo e as asas abertas passam da moldura do desenho
      className={`tuca overflow-visible tuca--${motion} ${className}`}
      style={style}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      focusable="false"
    >
      <defs>
        <clipPath id={eyeClip}>
          <ellipse cx="480" cy="268" rx="64" ry="63.5" />
        </clipPath>
        <clipPath id={bustClip}>
          <path d="M150 0H1000V640C800 730 400 730 150 640Z" />
        </clipPath>
      </defs>

      {full && <ellipse className="tuca-sombra" cx="480" cy="948" rx="250" ry="20" fill="#2a2a3c" opacity=".14" />}

      <g className="tuca-todo">
        {full && part('pernas')}

        <g className="tuca-tronco">
          {full ? (
            <>
              <g className="tuca-cauda">{part('cauda')}</g>
              <g className="tuca-asa-d">{part('asa-d')}</g>
              {part('corpo')}
              {vest}
            </>
          ) : (
            <g clipPath={`url(#${bustClip})`}>
              {part('corpo')}
              {vest}
            </g>
          )}

          <g className="tuca-cabeca">
            <g className={face.eye === 'piscando' ? 'tuca-piscadela' : undefined}>
              {part('cabeca')}
              {face.smile && part('sorriso')}

              <g clipPath={`url(#${eyeClip})`}>
                {face.eye === 'sorrindo' ? (
                  <>
                    <rect x="410" y="200" width="140" height="140" fill={CREAM} />
                    <path
                      d="M432 286C452 240 506 238 528 280C504 254 458 256 432 286Z"
                      fill={INK}
                      stroke={INK}
                      strokeWidth="7"
                      strokeLinejoin="round"
                    />
                  </>
                ) : (
                  <>
                    <g
                      transform={`translate(${face.pupil[0]} ${face.pupil[1]}) translate(495 271) scale(${face.pupil[2]}) translate(-495 -271)`}
                    >
                      {part('pupila')}
                    </g>
                    {face.lid && (
                      <g transform={`rotate(${face.lid[1]} 480 268) translate(0 ${face.lid[0]})`}>{part('palpebra')}</g>
                    )}
                    {face.eye === 'piscando' ? (
                      // A pálpebra desce com os cílios na borda e encontra a de baixo
                      <>
                        <path className="tuca-pisca-baixo" d="M405 284Q480 318 555 284V350H405Z" fill={CREAM} />
                        <g className="tuca-pisca-cima">
                          <path d="M405 150H555V280Q480 314 405 280Z" fill={CREAM} />
                          <path d="M405 280Q480 314 555 280" fill="none" stroke={INK} strokeWidth="13" />
                        </g>
                      </>
                    ) : (
                      <g className="tuca-palpebra">{part('palpebra')}</g>
                    )}
                  </>
                )}
              </g>

              {/* O capacete cobre a sobrancelha */}
              {hat !== 'obra' && <g className="tuca-sobrancelha">
                <path
                  d="M414 166C436 136 484 124 528 137C488 139 446 150 414 166Z"
                  fill={CREAM}
                  stroke={CREAM}
                  strokeWidth="5"
                  strokeLinejoin="round"
                  transform={`translate(${face.brow[0]} ${face.brow[1]}) rotate(${face.brow[2]} 470 150)`}
                />
              </g>}

              {talking ? (
                // Falando, um só bico gira do fechado ao aberto: o interior fica escondido atrás do de cima
                <g className="tuca-mandibula">
                  {part('fala-interior')}
                  {part('fala-lingua')}
                  {part('bico-fechado')}
                </g>
              ) : (
                <g transform={`rotate(${face.jaw} 553 387)`}>
                  {part(face.beak === 'fechado' ? 'bico-fechado' : 'mandibula')}
                  {face.tongue && part('lingua')}
                </g>
              )}
              {part('bico-superior')}

              {hat && (
                <image
                  href={`${DIR}/acessorio-${hat}.webp`}
                  x={ACCESSORIES[hat][0]}
                  y={ACCESSORIES[hat][1]}
                  width={ACCESSORIES[hat][2]}
                  height={ACCESSORIES[hat][3]}
                />
              )}

              {face.drop && (
                <g className="tuca-gota">
                  <path
                    d="M338 172C338 172 312 208 312 226C312 243 324 252 338 252C352 252 364 243 364 226C364 208 338 172 338 172Z"
                    fill="#8fc4d6"
                  />
                  <path d="M324 226C324 236 330 242 337 243" stroke="#e8f4f2" strokeWidth="6" fill="none" strokeLinecap="round" />
                </g>
              )}
            </g>
          </g>

          {full && <g className="tuca-asa-e">{part('asa-e')}</g>}
          {part('cachecol')}

          {thinking && (
            <g transform={`translate(0 ${cloudLift})`}>
              <g fill="#fdf8ea" stroke="#2b3152" strokeWidth="7">
                <circle className="tuca-bolha tuca-bolha-1" cx="490" cy="78" r="8" />
                <circle className="tuca-bolha tuca-bolha-2" cx="512" cy="50" r="13" />
              </g>
              <g transform="translate(20 -58)">
                <g className="tuca-nuvem">
                  {/* Contorno: os mesmos círculos com traço grosso, cobertos pelo preenchimento */}
                  <g fill="none" stroke="#2b3152" strokeWidth="14">
                    {CLOUD.map(([cx, cy, r]) => <circle key={`c${cx}${cy}`} cx={cx} cy={cy} r={r} />)}
                  </g>
                  <g fill="#fdf8ea">
                    {CLOUD.map(([cx, cy, r]) => <circle key={`f${cx}${cy}`} cx={cx} cy={cy} r={r} />)}
                    {/* Miolo: fecha o meio do balão, onde os círculos da borda não se encontram */}
                    <ellipse cx="560" cy="-32" rx="120" ry="60" />
                  </g>
                  <g className="tuca-reticencias" fill="#2b3152">
                    <circle cx="500" cy="-30" r="16" />
                    <circle cx="560" cy="-30" r="16" />
                    <circle cx="620" cy="-30" r="16" />
                  </g>
                </g>
              </g>
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}
