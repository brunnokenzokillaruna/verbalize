type ReviewReadyProps = {
  /** Painted object in public/vocabulary. */
  object: 'cartoes' | 'imagens';
  title: string;
  text: string;
  action: string;
  disabled?: boolean;
  onStart: () => void;
};

/** The moment before a review starts: what it is and one button. */
export function ReviewReady({ object, title, text, action, disabled = false, onStart }: ReviewReadyProps) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-center">
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center py-6">
        <div className="bg-creme-100 animate-scale-in grid aspect-square w-[min(56%,30dvh)] place-items-center rounded-[28px] shadow-[0_0_0_2px_var(--color-creme-300),0_5px_0_2px_var(--color-creme-300)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/vocabulary/${object}.webp`} alt="" className="w-[80%]" draggable={false} />
        </div>
        <h2 className="rv-title mt-8">{title}</h2>
        <p className="rv-text max-w-xs">{text}</p>
      </div>
      <button type="button" onClick={onStart} disabled={disabled} className="rv-cta">
        {action}
      </button>
    </div>
  );
}
