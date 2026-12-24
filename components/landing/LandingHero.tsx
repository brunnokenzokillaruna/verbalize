'use client';

import { useAuthModal } from '@/components/auth/AuthModalProvider';
import { LANDING_CSS } from '@/components/landing/landingCss';
import { LandingTuca } from '@/components/landing/LandingTuca';
import { Logo } from '@/components/ui/Logo';
import { OPEN_COURSES } from '@/lib/pausedCourses';

/** The public page: one painted view, Paris and London joined by a bridge, and Tuca on the terrace. */
export function LandingHero() {
  const { openModal } = useAuthModal();

  return (
    <div className="ld">
      <style dangerouslySetInnerHTML={{ __html: LANDING_CSS }} />
      <picture>
        <source media="(orientation: portrait)" srcSet="/landing/ponte-retrato.webp" />
        <img className="ld-art" src="/landing/ponte.webp" alt="" fetchPriority="high" draggable={false} />
      </picture>

      <header className="ld-top">
        <p className="ld-brand">
          <Logo size={44} alt="" />
          Verbalize
        </p>
      </header>

      <main id="main-content" className="ld-main">
        <div className="ld-copy">
          <h1>Seu português já é meio caminho andado</h1>
          <p>Aprenda {OPEN_COURSES} a partir do que você já sabe, com lições curtas e no seu ritmo.</p>
        </div>
        <div className="ld-actions">
          <button type="button" className="ld-btn is-main" onClick={() => openModal('signup')}>
            Criar conta grátis
          </button>
          <button type="button" className="ld-btn" onClick={() => openModal('login')}>
            Entrar
          </button>
        </div>
        <LandingTuca />
      </main>
    </div>
  );
}
