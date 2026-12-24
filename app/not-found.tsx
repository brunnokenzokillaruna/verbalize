import type { Metadata } from 'next';
import Link from 'next/link';
import { PaintedNotice } from '@/components/notice/PaintedNotice';

export const metadata: Metadata = { title: 'Página não encontrada' };

export default function NotFound() {
  return (
    <PaintedNotice
      art={{ wide: '/obra/estrada.webp', tall: '/obra/estrada-retrato.webp' }}
      title="Fim da estrada"
      text="Essa página não existe ou mudou de endereço."
      actions={
        <>
          <Link href="/dashboard" className="ld-btn is-main">
            Voltar às lições
          </Link>
          <Link href="/" className="ld-btn">
            Página inicial
          </Link>
        </>
      }
      tuca={{ expression: 'feliz', motion: 'parado', accessory: 'obra' }}
      line="Opa! Daqui para a frente ainda não tem estrada. Bora voltar?"
      props={
        <>
          <div className="pn-sign">
            <img src="/obra/placa.webp" alt="" draggable={false} />
            <b>404</b>
          </div>
          <img className="pn-cone is-front" src="/obra/cone.webp" alt="" draggable={false} />
        </>
      }
    />
  );
}
