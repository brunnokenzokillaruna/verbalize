import type { ReactNode } from 'react';
import Image from 'next/image';

/** A painted scene that takes the height left over by the rest of the stage. */
export function Picture({ src, children }: { src: string; children?: ReactNode }) {
  return (
    <div className="relative min-h-20 w-full flex-1 overflow-hidden rounded-3xl">
      <Image
        key={src}
        src={src}
        alt=""
        fill
        priority
        sizes="(min-width: 1024px) 430px, 100vw"
        className="object-cover object-[50%_30%]"
      />
      {children}
    </div>
  );
}

/** Picture and what goes with it: stacked on phones, side by side on computers. */
export function PictureLayout({ picture, children }: { picture: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3.5 lg:grid lg:grid-cols-2 lg:gap-8">
      <div className="flex min-h-20 flex-1 flex-col">{picture}</div>
      <div className="flex shrink-0 flex-col gap-3 lg:justify-center">{children}</div>
    </div>
  );
}
