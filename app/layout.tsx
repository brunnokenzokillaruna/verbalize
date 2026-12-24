import type { Metadata } from 'next';
import { Fraunces, DM_Sans } from 'next/font/google';
import { ThemeProvider } from '@/components/ThemeProvider';
import { OPEN_COURSES } from '@/lib/pausedCourses';
import { SITE_URL } from '@/lib/siteMetadata';
import './globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
  axes: ['opsz'],
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
  axes: ['opsz'],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `Verbalize — Aprenda ${OPEN_COURSES} com micro-histórias`,
    template: '%s | Verbalize',
  },
  description:
    `Aprenda ${OPEN_COURSES} com micro-histórias, pontes gramaticais e revisão espaçada. Método Ponte Português para brasileiros.`,
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: `Verbalize — Aprenda ${OPEN_COURSES} com micro-histórias`,
    description:
      `Micro-lições de ${OPEN_COURSES} para brasileiros: histórias contextuais, pontes gramaticais e revisão espaçada inteligente.`,
    url: SITE_URL,
    siteName: 'Verbalize',
    locale: 'pt_BR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `Verbalize — Aprenda ${OPEN_COURSES} com micro-histórias`,
    description:
      `Micro-lições de ${OPEN_COURSES} para brasileiros: histórias contextuais, pontes gramaticais e revisão espaçada inteligente.`,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${fraunces.variable} ${dmSans.variable}`}
      suppressHydrationWarning
    >
      <body>
        <ThemeProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:absolute focus:top-0 focus:left-0 focus:z-50 focus:p-4 focus:bg-surface focus:text-text-primary focus:font-bold focus:ring-2 focus:ring-primary"
          >
            Pular para o conteúdo principal
          </a>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
