/**
 * Geometry of the Verbalize mark: three wings in the flag colours (a V that reads as a
 * bird taking off). Shared by the <Logo> component and the Open Graph image. The SVG
 * files in public/brand/ and app/icon.svg hold the same paths; keep them in step.
 */
export const LOGO_VIEWBOX = '2 8 96 96';

export const LOGO_PATHS = {
  amarelo: 'M4 26C21 19 41 21 48 33C53 42 52 57 46.5 72C40 55 25 39 4 26Z',
  verde: 'M97 15C97 34 85 51 71 61C62 67 55 72 50 78C51 62 56 47 66 36C74 27 85 18 97 15Z',
  azul: 'M36 96.5C34 91 42 83 54 78.5C62 75.5 70 74 79 73.5C73 87 60 95.5 44 98C40 98.6 37 98 36 96.5Z',
} as const;
