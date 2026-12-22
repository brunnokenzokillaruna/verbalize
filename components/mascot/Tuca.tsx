import { useId, type CSSProperties } from 'react';

/**
 * Tuca, o tucano mascote do Verbalize.
 *
 * Desenho vetorial em partes (cabeça, olho, bico, asas, cauda), para que cada
 * expressão troque só o rosto e cada movimento gire só a parte que mexe.
 * As cores vêm dos tokens --tuca-* em globals.css (claro e escuro).
 */

export type TucaExpression =
  | 'feliz'
  | 'animado'
  | 'pensativo'
  | 'quase'
  | 'surpreso'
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
  /** Largura em px. A altura segue a proporção do desenho. */
  size?: number;
  className?: string;
  style?: CSSProperties;
  /** Nome acessível. Vazio (padrão) deixa o desenho decorativo. */
  alt?: string;
};

type Face = {
  /** Giro do bico inferior em graus: 0 é o sorriso aberto, -36 fecha. */
  jaw: number;
  brow: string;
  pupil: { x: number; y: number; r: number };
  eye: 'aberto' | 'fechado';
  tongue: boolean;
  drop?: boolean;
  /** Pálpebra parada sobre o olho, que dá o tom da expressão. */
  lid?: string;
};

const FACES: Record<TucaExpression, Face> = {
  feliz: {
    jaw: 0,
    brow: 'M124 62C134 56 152 56 164 62',
    pupil: { x: 153, y: 98, r: 14 },
    eye: 'aberto',
    tongue: true,
  },
  animado: {
    jaw: 9,
    brow: 'M124 52C134 44 152 44 164 50',
    pupil: { x: 152, y: 97, r: 16 },
    eye: 'aberto',
    tongue: true,
  },
  pensativo: {
    jaw: -36,
    brow: 'M122 52C130 42 150 40 162 48',
    pupil: { x: 141, y: 87, r: 13 },
    eye: 'aberto',
    tongue: false,
  },
  quase: {
    jaw: -22,
    brow: 'M124 64C136 62 152 58 164 50',
    pupil: { x: 151, y: 103, r: 13 },
    eye: 'aberto',
    tongue: false,
    drop: true,
    lid: 'M118 60H176V72L118 88Z',
  },
  surpreso: {
    jaw: 12,
    brow: 'M122 48C132 38 154 38 166 46',
    pupil: { x: 148, y: 96, r: 9 },
    eye: 'aberto',
    tongue: false,
  },
  piscadinha: {
    jaw: 0,
    brow: 'M124 60C134 54 152 54 164 60',
    pupil: { x: 153, y: 98, r: 14 },
    eye: 'fechado',
    tongue: true,
  },
};

const C = {
  corpo: 'var(--tuca-corpo)',
  corpoClaro: 'var(--tuca-corpo-claro)',
  face: 'var(--tuca-face)',
  bico: 'var(--tuca-bico)',
  bicoSombra: 'var(--tuca-bico-sombra)',
  ponta: 'var(--tuca-ponta)',
  boca: 'var(--tuca-boca)',
  lingua: 'var(--tuca-lingua)',
  mochila: 'var(--tuca-mochila)',
  mochilaClaro: 'var(--tuca-mochila-claro)',
  cachecol: 'var(--tuca-cachecol)',
  cachecolSombra: 'var(--tuca-cachecol-sombra)',
  perna: 'var(--tuca-perna)',
  pupila: 'var(--tuca-pupila)',
} as const;

const VIEWBOX = { corpo: '0 0 320 360', cabeca: '44 16 266 238' } as const;
/** Pensando, o desenho abre espaço acima da cabeça para o balão de pensamento. */
const VIEWBOX_PENSANDO = { corpo: '0 -100 320 460', cabeca: '44 -100 266 354' } as const;

/** Círculos que formam a nuvem de pensamento (cx, cy, r), centrada acima da cabeça. */
const NUVEM: ReadonlyArray<readonly [number, number, number]> = [
  [132, -30, 17],
  [150, -48, 22],
  [176, -58, 25],
  [204, -48, 22],
  [222, -30, 17],
  [204, -16, 19],
  [176, -12, 21],
  [148, -14, 18],
];

export function Tuca({
  expression = 'feliz',
  motion = 'parado',
  variant = 'corpo',
  size = 160,
  className = '',
  style,
  alt = '',
}: TucaProps) {
  const uid = useId().replace(/:/g, '');
  const face = FACES[expression];
  const full = variant === 'corpo';
  const viewBox = motion === 'pensar' ? VIEWBOX_PENSANDO[variant] : VIEWBOX[variant];
  const [, , vw, vh] = viewBox.split(' ').map(Number);
  // Falando, o bico parte do sorriso aberto e a animação fecha e abre.
  const jaw = motion === 'falar' ? 0 : face.jaw;
  const eyeClip = `tuca-olho-${uid}`;
  const jawClip = `tuca-mandibula-${uid}`;

  return (
    <svg
      viewBox={viewBox}
      width={size}
      height={(size * vh) / vw}
      className={`tuca tuca--${motion} ${className}`}
      style={style}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      focusable="false"
    >
      <defs>
        <clipPath id={eyeClip}>
          <circle cx="146" cy="96" r="23" />
        </clipPath>
        {/* Tudo do bico inferior fica abaixo da borda do bico superior. */}
        <clipPath id={jawClip}>
          <path d="M140 140L174 140C192 132 214 120 240 112C268 104 290 108 302 124L340 124L340 240L140 240Z" />
        </clipPath>
      </defs>

      {full && <ellipse className="tuca-sombra" cx="150" cy="343" rx="100" ry="8" fill={C.corpo} opacity=".12" />}

      <g className="tuca-todo">
        {full && (
          <g fill={C.perna}>
            <rect x="123" y="290" width="10" height="44" rx="5" />
            <rect x="163" y="290" width="10" height="44" rx="5" />
            <path d="M104 336c0-6 12-9 24-8h22c5 0 5 9 0 9h-44c-2 0-2 0-2-1ZM144 336c0-6 12-9 24-8h22c5 0 5 9 0 9h-44c-2 0-2 0-2-1Z" />
          </g>
        )}

        <g className="tuca-tronco">
          {full && (
            <>
              <g className="tuca-cauda">
                <path fill={C.corpo} d="M100 272C76 288 46 302 20 306C40 313 68 309 86 301C72 315 58 325 42 333C68 333 94 318 108 300Z" />
              </g>
              <rect fill={C.mochila} x="46" y="184" width="62" height="112" rx="22" />
              <rect fill={C.mochilaClaro} x="54" y="228" width="30" height="46" rx="11" />
              <circle fill={C.corpo} cx="62" cy="257" r="4" opacity=".6" />
            </>
          )}

          <path fill={C.corpo} d="M100 168C80 200 78 262 94 292C110 318 178 318 196 292C214 262 208 200 188 168Z" />

          <g className="tuca-cabeca">
            <path fill={C.corpo} d="M80 74C70 66 60 64 52 66C62 72 68 80 74 90ZM98 50C92 40 84 34 74 32C80 40 84 48 86 58Z" />
            <path fill={C.corpo} d="M72 120C68 66 104 34 146 34C186 34 210 62 208 110C206 150 190 178 150 188C106 194 76 166 72 120Z" />
            <path fill={C.face} d="M116 92C114 140 124 174 160 186C188 188 206 164 207 130L198 80C170 60 126 64 116 92Z" />

            <circle fill={C.bico} cx="146" cy="96" r="30" />
            {face.eye === 'aberto' ? (
              <>
                <circle fill="#fff" cx="146" cy="96" r="23" />
                <g className="tuca-pupila">
                  <circle fill={C.pupila} cx={face.pupil.x} cy={face.pupil.y} r={face.pupil.r} />
                  <circle fill="#fff" cx={face.pupil.x + face.pupil.r * 0.36} cy={face.pupil.y - face.pupil.r * 0.43} r={Math.max(3, face.pupil.r * 0.36)} />
                  <circle fill="#fff" cx={face.pupil.x - face.pupil.r * 0.28} cy={face.pupil.y + face.pupil.r * 0.5} r={Math.max(1.6, face.pupil.r * 0.16)} />
                </g>
                <g clipPath={`url(#${eyeClip})`}>
                  {face.lid && <path fill={C.corpo} d={face.lid} />}
                  <rect className="tuca-palpebra" fill={C.corpo} x="120" y="72" width="52" height="48" />
                </g>
              </>
            ) : (
              <>
                <circle fill={C.face} cx="146" cy="96" r="23" />
                <path d="M130 102C138 88 154 88 162 102" fill="none" stroke={C.corpo} strokeWidth="5.5" strokeLinecap="round" />
              </>
            )}
            <path d={face.brow} fill="none" stroke={C.face} strokeWidth="5" strokeLinecap="round" />

            {face.drop && (
              <path className="tuca-gota" fill="#8fd3ff" d="M96 58C96 58 88 70 88 75C88 80 92 83 96 83C100 83 104 80 104 75C104 70 96 58 96 58Z" />
            )}

            <g clipPath={`url(#${jawClip})`}>
              <g className="tuca-mandibula">
                <g transform={`rotate(${jaw} 178 140)`}>
                  <path fill={C.boca} d="M172 144L176 100L286 84L283 118L270 140L230 158L176 156Z" />
                  {face.tongue && (
                    <path fill={C.lingua} d="M210 147C222 138 240 133 258 133C264 134 264 139 258 143C247 150 232 154 220 154C213 154 209 151 210 147Z" />
                  )}
                  <path fill={C.bicoSombra} d="M174 139C186 140 200 142 214 144C232 147 248 144 260 136C270 128 278 118 282 110L288 114C284 150 240 182 190 177C176 169 172 155 174 139Z" />
                </g>
              </g>
            </g>

            <path fill={C.bico} d="M170 60C204 46 258 50 288 74C300 84 306 102 302 124C290 108 268 104 240 112C214 120 192 132 174 140C162 112 162 80 170 60Z" />
            <path fill={C.ponta} d="M262 56C284 64 300 84 304 108C305 116 304 122 302 124C292 112 282 107 268 106C272 88 270 70 262 56Z" />
            <path d="M186 68C206 60 226 58 244 60" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="5" strokeLinecap="round" />
          </g>

          {full && (
            <g className="tuca-asa-e">
              <path fill={C.corpoClaro} d="M114 202C96 208 86 232 88 256C89 266 92 274 97 280C99 272 103 270 106 274C108 266 111 264 114 268C120 246 122 222 114 202Z" />
            </g>
          )}
          {full && (
            <g>
              <path fill={C.mochila} d="M124 198C133 230 137 262 135 302L122 304C123 264 121 232 111 204Z" />
              <rect fill={C.mochilaClaro} x="116" y="246" width="24" height="14" rx="4" transform="rotate(4 128 253)" />
              <rect fill={C.corpo} x="122" y="250" width="12" height="6" rx="2" transform="rotate(4 128 253)" />
            </g>
          )}

          <path fill={C.cachecol} d="M94 176C120 192 172 196 206 174C212 184 210 196 202 202C170 216 122 214 94 198C88 190 88 182 94 176Z" />
          <path fill={C.cachecol} d="M150 200L136 246L156 238L168 252L176 204Z" />
          <path fill={C.cachecolSombra} d="M150 200L176 204L172 214L152 210Z" />

          {motion === 'pensar' && (
            <g className="tuca-pensamento">
              {/* Bolhinhas que sobem do alto da cabeça até o balão: o sinal clássico de "pensando" */}
              <circle className="tuca-bolha tuca-bolha-1" cx="166" cy="26" r="3.5" fill="#fff" stroke={C.corpo} strokeWidth="2.5" />
              <circle className="tuca-bolha tuca-bolha-2" cx="174" cy="16" r="5" fill="#fff" stroke={C.corpo} strokeWidth="2.5" />
              <circle className="tuca-bolha tuca-bolha-3" cx="184" cy="4" r="6.5" fill="#fff" stroke={C.corpo} strokeWidth="2.5" />
              <g className="tuca-nuvem">
                {/* Sombra suave deslocada, que dá volume ao balão */}
                <g fill={C.corpo} opacity=".14" transform="translate(3 5)">
                  {NUVEM.map(([cx, cy, r]) => <circle key={`s${cx}${cy}`} cx={cx} cy={cy} r={r} />)}
                </g>
                {/* Contorno: os mesmos círculos com traço grosso, cobertos pelo preenchimento */}
                <g fill="none" stroke={C.corpo} strokeWidth="5">
                  {NUVEM.map(([cx, cy, r]) => <circle key={`c${cx}${cy}`} cx={cx} cy={cy} r={r} />)}
                </g>
                <g fill="#fff">
                  {NUVEM.map(([cx, cy, r]) => <circle key={`f${cx}${cy}`} cx={cx} cy={cy} r={r} />)}
                  {/* Miolo: fecha o meio do balão, onde os círculos da borda não se encontram */}
                  <ellipse cx="177" cy="-34" rx="44" ry="22" />
                </g>
                {/* Brilho no alto do balão */}
                <path d="M158 -60C164 -68 176 -72 188 -70" fill="none" stroke={C.corpo} strokeOpacity=".12" strokeWidth="4" strokeLinecap="round" />
                <g className="tuca-reticencias" fill={C.corpo}>
                  <circle cx="156" cy="-32" r="6.5" />
                  <circle cx="177" cy="-32" r="6.5" />
                  <circle cx="198" cy="-32" r="6.5" />
                </g>
              </g>
            </g>
          )}

          {full && (
            <g className="tuca-asa-d">
              <g transform="rotate(14 232 236)">
                <rect fill={C.mochila} x="210" y="196" width="46" height="76" rx="9" />
                <rect fill="#e3f5ea" x="216" y="204" width="34" height="58" rx="4" />
                <rect fill={C.cachecol} x="221" y="212" width="20" height="5" rx="2.5" />
                <rect fill="#9cc9ad" x="221" y="222" width="24" height="4" rx="2" />
                <rect fill="#9cc9ad" x="221" y="231" width="16" height="4" rx="2" />
              </g>
              <path fill={C.corpo} d="M182 204C200 212 214 230 222 248C230 244 240 246 242 254C244 264 232 272 220 270C206 268 186 252 176 230Z" />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}
