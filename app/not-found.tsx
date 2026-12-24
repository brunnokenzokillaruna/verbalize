import type { Metadata } from 'next';
import Link from 'next/link';
import { PaintedNotice } from '@/components/notice/PaintedNotice';

export const metadata: Metadata = { title: 'Página não encontrada' };

export default function NotFound() {
  return (
    <PaintedNotice
      art={{ wide: '/obra/mapa.webp', tall: '/obra/mapa-retrato.webp' }}
      artPosition="ground"
      title="Essa página não está no mapa"
      text="O endereço pode ter mudado ou estar com uma letra trocada."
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
      tuca={{ expression: 'surpreso', motion: 'parado' }}
      line="Ih, virei na curva errada! Acontece até com quem tem asas."
      props={
        <div className="pn-sign">
          <img src="/obra/placa.webp" alt="" draggable={false} />
          <b>404</b>
        </div>
      }
    />
  );
}
